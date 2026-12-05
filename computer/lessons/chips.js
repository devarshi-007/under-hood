// Lesson · How Chips Are Made
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .ch-t{fill:var(--ink);font:600 12px var(--sans)} svg .ch-b{fill:var(--ink);font:800 14px var(--sans)} svg .ch-h{fill:var(--ink);font:800 22px var(--mono)}
    svg .ch-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ch-m{fill:var(--ink);font:700 12px var(--mono)} svg .ch-w{fill:#fff;font:800 12px var(--mono)}
    svg .ch-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ch-card.act{stroke:var(--accent);stroke-width:2.5}
    svg .ch-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.2} svg .ch-gl{stroke:var(--line);stroke-width:1}
    svg [data-id]{cursor:pointer} svg [data-id]:hover .ch-card,svg [data-id]:hover .ch-slot{stroke:var(--accent);stroke-width:2.2}
    svg .ch-ray{stroke:#9b6ad6;stroke-width:3;stroke-dasharray:8 6;animation:flow .4s linear infinite}`;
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
  const wrapText = (s, x, y, max, cls = 'ch-t', lh = 18) => { let out = '', line = ''; s.split(' ').forEach(w => { if ((line + w).length > max) { out += `<text class="${cls}" x="${x}" y="${y}">${line}</text>`; y += lh; line = ''; } line += w + ' '; }); return out + `<text class="${cls}" x="${x}" y="${y}">${line}</text>`; };
  const SI = '#9aa0a8', DOPE = '#4f86e8', RES = '#e0a21c', OX = '#cfd6c4';

  // ---------- 1. sand to wafer ----------
  const SAND = [
    ['Sand', 'Quartz sand is silicon dioxide (SiO₂). Heated with carbon in an arc furnace to about 2,000 °C, it gives ~98% pure "metallurgical" silicon.'],
    ['Purify', 'Chemically purified into polysilicon that is 99.9999999% silicon or better ("nine nines"): about one stray atom per billion.'],
    ['Crystal', 'Czochralski process: dip a seed crystal into molten silicon (melts at 1,414 °C) and pull it up slowly while turning. Out comes one perfect crystal, 300 mm across.'],
    ['Slice', 'A diamond wire saw cuts the ingot into wafers about 0.775 mm thick.'],
    ['Polish', 'Wafers are polished until they are flatter than almost anything else people make. Each one will carry hundreds of chips.'],
  ];
  function sandSVG(k, t) {
    let s = '';
    SAND.forEach(([n], i) => { const x = 20 + i * 130, cur = i === k;
      s += `<g data-id="s${i}"><rect class="ch-card ${cur ? 'act' : ''}" x="${x}" y="16" width="120" height="34" rx="9" ${i < k ? 'style="fill:var(--accent-soft)"' : ''}/><text class="ch-m" x="${x + 60}" y="38" text-anchor="middle">${i + 1}. ${n}</text></g>`; });
    const cx = 340;
    if (k === 0) { for (let i = 0; i < 160; i++) { const a = i * 2.4, r = Math.sqrt(i) * 11, x = cx + Math.cos(a) * r * 1.6, y = 230 + Math.sin(a) * r * 0.55 + (i % 7); s += `<circle cx="${x}" cy="${y}" r="${3 + (i % 3)}" fill="${['#e8d4a2', '#d8c08a', '#c9ad74'][i % 3]}"/>`; }
      s += `<text class="ch-b" x="${cx}" y="150" text-anchor="middle">SiO₂ + C → Si + CO₂ (simplified)</text>`; }
    if (k === 1) { for (let i = 0; i < 9; i++) { const x = 120 + i * 50; s += `<rect x="${x}" y="${180 + (i % 2) * 10}" width="40" height="${90 - (i % 3) * 12}" rx="6" fill="${SI}" stroke="var(--ink3)"/>`; }
      s += `<text class="ch-h" x="${cx}" y="150" text-anchor="middle" style="fill:var(--accent)">99.9999999 %</text>`; }
    if (k === 2) {
      const L = 40 + 150 * ((t % 6000) / 6000);
      s += `<rect x="${cx - 120}" y="300" width="240" height="60" rx="10" fill="#e0663e" opacity=".85"/><text class="ch-w" x="${cx}" y="336" text-anchor="middle">molten Si · 1,414 °C</text>`;
      s += `<line x1="${cx}" y1="70" x2="${cx}" y2="${300 - L - 20}" stroke="var(--ink3)" stroke-width="3"/>`;
      s += `<path d="M${cx - 60} ${300 - L}h120v${L - 8}q-60 22 -120 0z" fill="${SI}" stroke="var(--ink3)" stroke-width="2"/>`;
      for (let i = 0; i < 6; i++) { const yy = 300 - L + ((i * 30 + t / 20) % L); if (yy < 300 - 6) s += `<line x1="${cx - 58}" x2="${cx + 58}" y1="${yy}" y2="${yy + 4}" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`; }
      s += `<path d="M${cx - 8} ${300 - L - 20}h16l-4 20h-8z" fill="${SI}"/><text class="ch-s" x="${cx + 80}" y="${300 - L / 2}">↑ pulled ~1 mm/min, turning</text>`;
    }
    if (k === 3) { const n = Math.floor((t / 400) % 9);
      s += `<rect x="120" y="170" width="${300 - n * 26}" height="120" rx="12" fill="${SI}" stroke="var(--ink3)" stroke-width="2"/>`;
      for (let i = 0; i < n; i++) s += `<ellipse cx="${440 + i * 24 - n * 26}" cy="230" rx="6" ry="60" fill="${SI}" stroke="var(--ink3)"/>`;
      s += `<line x1="${420 - n * 26}" y1="150" x2="${420 - n * 26}" y2="310" stroke="var(--bad)" stroke-width="2" stroke-dasharray="5 3"/><text class="ch-s" x="${420 - n * 26}" y="142" text-anchor="middle">diamond wire</text>`; }
    if (k === 4) { s += `<ellipse cx="${cx}" cy="230" rx="150" ry="80" fill="${SI}" stroke="var(--ink3)" stroke-width="2"/><ellipse cx="${cx - 40 + Math.sin(t / 700) * 40}" cy="${206}" rx="50" ry="14" fill="#fff" opacity=".45"/>`;
      s += `<text class="ch-s" x="${cx}" y="340" text-anchor="middle">300 mm wafer · flatness within nanometres</text>`; }
    s += wrapText(SAND[k][1], 20, 376, 96);
    return SVG(680, 420, s);
  }

  // ---------- 2. photolithography ----------
  const LSTEP = ['Oxidised wafer', 'Coat photoresist', 'Expose through the mask', 'Develop', 'Etch', 'Dope (ion implant)', 'Strip resist'];
  const litho0 = () => ({ mask: [0, 1, 0, 0, 1, 1, 0, 1], step: 0, layer: 1, doped: [0, 0, 0, 0, 0, 0, 0, 0] });
  function cellState(L, i, step) {
    const open = L.mask[i];
    return { resist: step >= 1 && step < 6 && !(step >= 3 && open), exposed: step >= 2 && open, oxide: !(step >= 4 && open), doped: L.doped[i] || (step >= 5 && open) };
  }
  function lithoSVG(L, f) {
    const x0 = 80, cw = 65, st = L.step; let s = '';
    // lamp
    s += `<rect x="${x0 + 150}" y="18" width="220" height="30" rx="10" style="fill:${st === 2 ? '#9b6ad6' : 'var(--panel2)'};stroke:var(--line)"/><text class="${st === 2 ? 'ch-w' : 'ch-s'}" x="${x0 + 260}" y="38" text-anchor="middle">UV / EUV light source</text>`;
    // mask
    s += `<text class="ch-s" x="20" y="96">mask</text>`;
    for (let i = 0; i < 8; i++) s += `<g data-id="m${i}"><rect class="ch-slot" x="${x0 + i * cw}" y="80" width="${cw}" height="22" style="fill:${L.mask[i] ? 'var(--panel)' : 'var(--ink)'}"/>${L.mask[i] ? '' : ''}</g>`;
    s += `<text class="ch-s" x="${x0 + 8 * cw + 8}" y="96">← click</text>`;
    if (st === 2) for (let i = 0; i < 8; i++) { if (!L.mask[i]) continue; const x = x0 + i * cw + cw / 2; s += `<line class="ch-ray" x1="${x}" y1="50" x2="${x}" y2="${lerp(110, 254, f)}"/>`; }
    s += `<text class="ch-s" x="20" y="150">lens</text><ellipse cx="${x0 + 260}" cy="146" rx="250" ry="10" style="fill:var(--accent-soft);stroke:var(--accent)" opacity=".7"/>`;
    // wafer cross-section
    const ys = 300, yo = 280, yr = 254;
    s += `<text class="ch-s" x="20" y="${ys + 30}">silicon</text><text class="ch-s" x="20" y="${yo + 15}">oxide</text><text class="ch-s" x="20" y="${yr + 16}">resist</text>`;
    s += `<rect x="${x0}" y="${ys}" width="${8 * cw}" height="60" fill="${SI}"/>`;
    for (let i = 0; i < 8; i++) {
      const x = x0 + i * cw, a = cellState(L, i, st), pv = cellState(L, i, Math.max(0, st - 1));
      if (a.doped) s += `<rect x="${x + 4}" y="${ys}" width="${cw - 8}" height="${(st === 5 && L.mask[i] && !L.doped[i] ? f : 1) * 22}" rx="4" fill="${DOPE}"/>`;
      const oxH = st === 4 && L.mask[i] ? 20 * (1 - f) : a.oxide ? 20 : 0; if (oxH > 0) s += `<rect x="${x}" y="${ys - oxH}" width="${cw}" height="${oxH}" fill="${OX}" stroke="var(--ink3)" stroke-width=".5"/>`;
      let rH = a.resist ? 26 : 0, op = 1;
      if (st === 1) rH = 26 * clamp(f * 8 - i, 0, 1);
      if (st === 3 && L.mask[i]) rH = 26 * (1 - f);
      if (st === 6) { rH = 26; op = 1 - f; if (!pv.resist) rH = 0; }
      if (rH > 0) s += `<rect x="${x}" y="${yo - rH}" width="${cw}" height="${rH}" fill="${(a.exposed || pv.exposed) && st >= 2 ? '#c9a3e8' : RES}" opacity="${op}" stroke="var(--ink3)" stroke-width=".5"/>`;
      if (st === 5 && L.mask[i]) for (let k = 0; k < 4; k++) { const yy = lerp(120, ys + 10, (f * 1.5 + k * 0.25) % 1); s += `<circle cx="${x + 12 + k * 14}" cy="${yy}" r="3.5" fill="${DOPE}"/>`; }
    }
    s += `<text class="ch-b" x="20" y="392">Step ${st} · ${LSTEP[st]}</text><text class="ch-s" x="660" y="392" text-anchor="end">layer ${L.layer} · real chips repeat this with dozens of masks</text>`;
    return SVG(680, 410, s);
  }

  // ---------- 3. EUV / resolution ----------
  const LIGHT = [['i-line', 365, 0.6, 1990], ['KrF', 248, 0.8, 1996], ['ArF', 193, 0.93, 2001], ['ArF immersion', 193, 1.35, 2006], ['EUV', 13.5, 0.33, 2019], ['High-NA EUV', 13.5, 0.55, 2025]];
  const K1 = 0.3, cd = l => K1 * l[1] / l[2];
  function euvSVG(e) {
    const l = LIGHT[e.src], c = cd(l), w = e.w, ratio = c / w, sig = clamp((ratio - 0.6) * 18, 0, 40);
    let s = `<defs><filter id="ch-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${sig.toFixed(1)} 0"/></filter></defs>`;
    s += `<text class="ch-s" x="20" y="24">MASK PATTERN · lines ${w} nm wide, ${w} nm apart (zoomed so they always look the same size)</text>`;
    for (let i = 0; i < 8; i++) s += `<rect x="${60 + i * 72}" y="36" width="36" height="70" fill="var(--ink)"/>`;
    s += `<text class="ch-s" x="20" y="140">PRINTED IN RESIST with ${l[0]} light (λ = ${l[1]} nm, NA = ${l[2]})</text>`;
    s += `<rect x="40" y="150" width="600" height="90" style="fill:var(--panel2)"/><g filter="url(#ch-blur)">`;
    for (let i = 0; i < 8; i++) s += `<rect x="${60 + i * 72}" y="160" width="36" height="70" fill="${RES}"/>`;
    s += `</g>`;
    const ok = ratio <= 1;
    s += `<text class="ch-b" x="340" y="272" text-anchor="middle" style="fill:${ok ? 'var(--accent)' : 'var(--bad)'}">${ok ? 'Sharp lines: this light can print it' : ratio < 1.6 ? 'Blurry: the lines start to merge' : 'Mush: the light is far too coarse for this pattern'}</text>`;
    // chart of minimum feature per source
    s += `<text class="ch-s" x="20" y="302">SMALLEST LINE ≈ k₁ · λ / NA (k₁ = 0.3) · click a source</text>`;
    LIGHT.forEach((L, i) => { const x = 20 + i * 108, h = 58 * Math.log10(cd(L) + 1) / Math.log10(200), sel = i === e.src;
      s += `<g data-id="l${i}"><rect class="ch-slot" x="${x}" y="310" width="100" height="94" rx="8" ${sel ? 'style="stroke:var(--accent);stroke-width:2.5"' : ''}/><rect x="${x + 30}" y="${390 - h}" width="40" height="${h}" rx="3" fill="${L[1] < 20 ? '#9b6ad6' : '#4f86e8'}" opacity="${sel ? 1 : 0.6}"/>`;
      s += `<text class="ch-m" x="${x + 50}" y="${384 - h}" text-anchor="middle" style="font-size:11px">${cd(L).toFixed(0)} nm</text><text class="ch-s" x="${x + 50}" y="400" text-anchor="middle" style="font-size:9.5px">${L[0]}</text></g>`; });
    return SVG(680, 412, s);
  }

  // ---------- 4. scale ----------
  const THINGS = [
    ['human hair', 80e-6, 'hair'], ['red blood cell', 7e-6, 'rbc'], ['bacterium', 2e-6, 'bac'], ['virus', 100e-9, 'vir'],
    ['transistor gates ("3 nm" chip)', 48e-9 * 5, 'gate'], ['DNA strand', 2e-9, 'dna'], ['silicon atoms', 0.235e-9 * 6, 'atom'],
  ];
  function scaleSVG(z) {
    const fov = 10 ** z, W = 640, px = W / fov, cx = 340, cy = 190; let s = '';
    s += `<defs><clipPath id="ch-vp"><rect x="20" y="30" width="640" height="320" rx="14"/></clipPath></defs><rect class="ch-card" x="20" y="30" width="640" height="320" rx="14"/><g clip-path="url(#ch-vp)">`;
    let best = null;
    const draw1 = (k, cx, d, op) => {
      let o = '';
      if (k === 'hair') o += `<circle cx="${cx}" cy="${cy}" r="${d / 2}" fill="#8a6a4a" stroke="#6b4f35" stroke-width="3"/>`;
      if (k === 'rbc') o += `<circle cx="${cx}" cy="${cy}" r="${d / 2}" fill="#d9534f"/><circle cx="${cx}" cy="${cy}" r="${d / 5}" fill="#b23c39"/>`;
      if (k === 'bac') o += `<rect x="${cx - d / 2}" y="${cy - d / 8}" width="${d}" height="${d / 4}" rx="${d / 8}" fill="#3fa34d"/>`;
      if (k === 'vir') { o += `<circle cx="${cx}" cy="${cy}" r="${d / 2}" fill="#9b6ad6"/>`; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; o += `<line x1="${cx + Math.cos(a) * d / 2}" y1="${cy + Math.sin(a) * d / 2}" x2="${cx + Math.cos(a) * d * 0.62}" y2="${cy + Math.sin(a) * d * 0.62}" stroke="#9b6ad6" stroke-width="${Math.max(1, d / 40)}"/>`; } }
      if (k === 'gate') { const p = d / 5; for (let i = -2; i <= 2; i++) o += `<rect x="${cx + i * p - p * 0.17}" y="${cy - p * 1.2}" width="${p * 0.34}" height="${p * 2.4}" fill="#e0663e"/>`; }
      if (k === 'dna') { let a = '', b = ''; for (let i = -60; i <= 60; i++) { const x = cx + i * d / 6, yy = Math.sin(i / 3) * d / 2; a += (i === -60 ? 'M' : 'L') + x.toFixed(1) + ' ' + (cy + yy).toFixed(1); b += (i === -60 ? 'M' : 'L') + x.toFixed(1) + ' ' + (cy - yy).toFixed(1); } o += `<path d="${a}" stroke="#4f86e8" stroke-width="${Math.max(1.5, d / 8)}" fill="none"/><path d="${b}" stroke="#16a394" stroke-width="${Math.max(1.5, d / 8)}" fill="none"/>`; }
      if (k === 'atom') { const p = d / 6; if (p > 3) for (let i = -60; i <= 60; i++) for (let j = -30; j <= 30; j++) { const x = cx + i * p + (j % 2) * p / 2, y = cy + j * p * 0.86; if (x > 10 && x < 670 && y > 20 && y < 360) o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(p * 0.3).toFixed(1)}" fill="${SI}"/>`; } }
      return `<g opacity="${op}">${o}</g>`;
    };
    const vis = THINGS.map(t => [...t, t[1] * px]).filter(t => t[3] >= 4 && t[3] < 40000);
    const bg = vis.filter(t => t[3] > 1.3 * W && t[2] !== 'atom' && t[2] !== 'dna').pop();
    if (bg) s += draw1(bg[2], cx, bg[3], 0.16) + `<text class="ch-s" x="${W - 4}" y="52" text-anchor="end">inside a ${bg[0]}</text>`;
    const band = vis.filter(t => t[3] <= 1.3 * W || (t[2] === 'atom' && t[3] / 6 > 3));
    band.forEach(([n, size, k, d], i) => {
      const x = band.length === 1 ? cx : 20 + W * (i + 0.5) / band.length;
      if (!best || Math.abs(Math.log(d / (W * 0.4))) < Math.abs(Math.log(best[1] / (W * 0.4)))) best = [n, d];
      s += draw1(k, k === 'atom' ? cx : x, d, 0.9);
      if (k !== 'atom') s += `<rect x="${x - n.length * 3.4 - 8}" y="318" width="${n.length * 6.8 + 16}" height="20" rx="6" style="fill:var(--panel)" opacity=".9"/><text class="ch-s" x="${x}" y="332" text-anchor="middle" style="fill:var(--ink)">${n}</text>`;
    });
    s += `</g>`;
    // scale bar
    const nice = [1, 2, 5]; let bar = 0, lab = ''; const target = fov / 4; const e = Math.floor(Math.log10(target)); for (const m of nice) { const v = m * 10 ** e; if (v <= target) { bar = v; } }
    const fmt = v => v >= 1e-3 ? (v * 1e3).toFixed(0) + ' mm' : v >= 1e-6 ? +(v * 1e6).toPrecision(2) + ' µm' : v >= 1e-9 ? +(v * 1e9).toPrecision(2) + ' nm' : +(v * 1e12).toPrecision(2) + ' pm';
    s += `<rect x="40" y="62" width="${bar * px}" height="8" fill="var(--ink)"/><text class="ch-m" x="40" y="86">${fmt(bar)}</text>`;
    s += `<text class="ch-b" x="340" y="380" text-anchor="middle">view is ${fmt(fov)} wide${best ? ' · now in view: ' + best[0] : ''}</text>`;
    return SVG(680, 400, s);
  }

  // ---------- 5. transistor shapes (isometric) ----------
  const FET = {
    planar: { name: 'Planar', sides: 1, year: 'until ~2011', leak: 3 },
    finfet: { name: 'FinFET', sides: 3, year: 'Intel 22 nm, 2011', leak: 1 },
    gaa: { name: 'Gate-all-around', sides: 4, year: 'Samsung 3 nm 2022 · TSMC N2, Intel 18A 2025', leak: 0 },
  };
  function fetSVG(kind, vg, t) {
    Iso.reset(46);
    const on = vg >= 0.5, blue = 'tint" style="--tint:' + DOPE, ch = on ? 'on' : 'tint';
    const B = (x, y, z, w, d, h, cls, sty = '') => `<g style="${sty}">${Iso.box(x, y, z, w, d, h, { cls })}</g>`;
    const tintG = (x, y, z, w, d, h, col, op = 1) => `<g style="--tint:${col};opacity:${op}">${Iso.box(x, y, z, w, d, h, { cls: 'tint' })}</g>`;
    let s = Iso.box(0, 0, 0, 6, 4, 0.8, { cls: 'board' });
    const chan = (x, y, z, w, d, h) => on ? Iso.box(x, y, z, w, d, h, { cls: 'on' }) : tintG(x, y, z, w, d, h, SI);
    const gate = (x, y, z, w, d, h) => tintG(x, y, z, w, d, h, '#d1497a', 0.72);
    let path = [];
    if (kind === 'planar') {
      s += tintG(0.4, 0.7, 0.8, 1.6, 2.6, 0.25, DOPE) + chan(2.0, 0.7, 0.8, 2.0, 2.6, 0.1) + gate(2.1, 0.6, 0.9, 1.8, 2.8, 0.9) + tintG(4.0, 0.7, 0.8, 1.6, 2.6, 0.25, DOPE, 0.85);
      path = [[1.2, 2.0, 1.0], [4.8, 2.0, 1.0]];
    } else if (kind === 'finfet') {
      s += tintG(0.4, 1.7, 0.8, 1.7, 0.6, 1.5, DOPE) + chan(2.1, 1.7, 0.8, 1.8, 0.6, 1.5) + gate(2.1, 0.9, 0.8, 1.8, 2.2, 2.0) + tintG(3.9, 1.7, 0.8, 1.7, 0.6, 1.5, DOPE, 0.85);
      path = [[1.2, 2.0, 1.8], [4.8, 2.0, 1.8]];
    } else {
      s += tintG(0.4, 1.2, 0.8, 1.7, 1.6, 2.0, DOPE);
      [1.15, 1.65, 2.15].forEach(z => s += chan(2.1, 1.2, z, 1.8, 1.6, 0.22));
      s += gate(2.1, 0.8, 0.8, 1.8, 2.4, 2.0) + tintG(3.9, 1.2, 0.8, 1.7, 1.6, 2.0, DOPE, 0.55);
      path = [[1.2, 2.0, 2.3], [4.8, 2.0, 2.3]];
    }
    // electrons
    const n = on ? 6 : FET[kind].leak;
    for (let i = 0; i < n; i++) { const g = ((t / (on ? 1400 : 3200)) + i / Math.max(n, 1)) % 1, p = path[0].map((v, j) => lerp(v, path[1][j], g)); const [X, Y] = Iso.P(...p); s += `<circle cx="${X.toFixed(1)}" cy="${(Y - 6).toFixed(1)}" r="5" fill="${on ? '#4f86e8' : 'var(--bad)'}" stroke="#fff" stroke-width="1.2"/>`; }
    const top = { planar: [1.05, 1.8], finfet: [2.3, 2.8], gaa: [2.8, 2.8] }[kind];
    s += Iso.pill(1.0, 2.0, top[0], 'source', 'soft', 70) + Iso.pill(3.0, 0.8, top[1], 'gate', 'acc', 40) + Iso.pill(5.0, 2.0, top[0], 'drain', 'soft', 60);
    return Iso.svg(s, 30, 600, 380);
  }

  // ---------- 6. yield ----------
  const WAFER_R = 150, EDGE = 3, WAFER_COST = 17000;
  const y0w = () => ({ area: 100, D: 0.1, pts: [], seed: 1, shown: 1 });
  function sprinkle(y) { const n = Math.round(y.D * Math.PI * 15 * 15); y.pts = []; for (let i = 0; i < n; i++) { const r = WAFER_R * Math.sqrt(Math.random()), a = Math.random() * 2 * Math.PI; y.pts.push([r * Math.cos(a), r * Math.sin(a)]); } }
  function dies(y) {
    const s = Math.sqrt(y.area), R = WAFER_R - EDGE, out = []; const n = Math.ceil(WAFER_R / s) + 1;
    for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const x = i * s, yy = j * s; const corners = [[x, yy], [x + s, yy], [x, yy + s], [x + s, yy + s]]; if (corners.every(([a, b]) => a * a + b * b <= R * R)) out.push([x, yy]); }
    return { s, list: out };
  }
  function yieldStats(y, frac = 1) {
    const { s, list } = dies(y), pts = y.pts.slice(0, Math.round(y.pts.length * frac));
    const bad = list.map(([x, yy]) => pts.some(([a, b]) => a >= x && a < x + s && b >= yy && b < yy + s));
    const good = bad.filter(b => !b).length;
    return { s, list, bad, good, total: list.length, pts, pred: Math.exp(-y.D * y.area / 100) };
  }
  function yieldSVG(y, frac = 1) {
    const S = yieldStats(y, frac), k = 1.2, cx = 210, cy = 200; let s = '';
    s += `<circle cx="${cx}" cy="${cy}" r="${WAFER_R * k}" style="fill:var(--panel2);stroke:var(--ink3);stroke-width:2"/>`;
    S.list.forEach(([x, yy], i) => s += `<rect x="${(cx + x * k).toFixed(1)}" y="${(cy + yy * k).toFixed(1)}" width="${(S.s * k - 0.8).toFixed(1)}" height="${(S.s * k - 0.8).toFixed(1)}" fill="${S.bad[i] ? 'var(--bad)' : '#3fa34d'}" opacity="${S.bad[i] ? 0.8 : 0.75}"/>`);
    S.pts.forEach(([a, b]) => s += `<circle cx="${(cx + a * k).toFixed(1)}" cy="${(cy + b * k).toFixed(1)}" r="2.2" fill="var(--ink)"/>`);
    s += `<path d="M${cx - 10} ${cy + WAFER_R * k - 2}h20" stroke="var(--ink3)" stroke-width="3"/>`;
    const yl = S.total ? S.good / S.total : 0;
    const rows = [['die size', `${y.area} mm² (${S.s.toFixed(1)} mm square)`], ['defects', `${y.D.toFixed(2)} per cm² · ${S.pts.length} on this wafer`], ['dies per wafer', S.total], ['good dies', S.good], ['yield (this wafer)', (yl * 100).toFixed(0) + '%'], ['model e^(−D·A)', (S.pred * 100).toFixed(0) + '%'], ['cost per good die', S.good ? '$' + Math.round(WAFER_COST / S.good).toLocaleString() : '–']];
    s += `<rect class="ch-card" x="410" y="30" width="250" height="300" rx="12"/><text class="ch-s" x="426" y="54">ONE 300 mm WAFER</text>`;
    rows.forEach(([a, b], i) => s += `<text class="ch-s" x="426" y="${84 + i * 34}">${a}</text><text class="ch-m" x="426" y="${100 + i * 34}" ${i === 4 ? 'style="fill:var(--accent);font-size:15px"' : ''}>${b}</text>`);
    s += `<text class="ch-t" x="20" y="402">Green dies work; a single dust-sized defect kills a red one. Assumes a $17,000 wafer.</text>`;
    return SVG(680, 414, s);
  }

  // ---------- 7. chiplets ----------
  const CH = { A: 600, D: 0.2 };
  const chipStat = n => { const a = n === 1 ? CH.A : CH.A / n * 1.1, y = Math.exp(-CH.D * a / 100); return { a, y, si: n * a / y }; };
  function chipSVG(c, t) {
    const S = chipStat(c.n), M = chipStat(1); let s = '';
    s += `<text class="ch-s" x="20" y="24">${c.view === 'top' ? `TOP VIEW · ${CH.A} mm² of logic as ${c.n === 1 ? 'one big die' : c.n + ' chiplets'}` : c.view === '25d' ? 'SIDE VIEW · 2.5D: chips side by side on a silicon interposer' : 'SIDE VIEW · 3D: dies stacked and bonded face to face'}</text>`;
    if (c.view === 'top') {
      s += `<rect x="40" y="40" width="300" height="300" rx="12" fill="#2f6b3a" opacity=".85"/><text class="ch-s" x="190" y="356" text-anchor="middle">package substrate</text>`;
      const cols = c.n === 1 ? 1 : c.n === 2 ? 2 : c.n === 4 ? 2 : 4, rows = Math.ceil(c.n / cols), gap = c.n === 1 ? 0 : 10, side = (260 - gap * (cols - 1)) / cols, h = (260 - gap * (rows - 1)) / rows;
      for (let i = 0; i < c.n; i++) { const x = 60 + (i % cols) * (side + gap), y = 60 + Math.floor(i / cols) * (h + gap); s += `<rect x="${x}" y="${y}" width="${side}" height="${h}" rx="4" fill="${SI}" stroke="var(--ink)" stroke-width="1.5"/><text class="ch-w" x="${x + side / 2}" y="${y + h / 2 + 4}" text-anchor="middle" style="fill:var(--ink)">${Math.round(S.a)} mm²</text>`; }
      if (c.n > 1) for (let i = 0; i < c.n - 1; i++) { const x = 60 + (i % cols) * (side + gap) + side, y = 60 + Math.floor(i / cols) * (h + gap) + h / 2; if ((i % cols) < cols - 1) s += `<rect x="${x}" y="${y - 12}" width="${gap}" height="24" fill="var(--on)"/>`; }
      // bars
      const bar = (y, lab, v, col) => { const w = 260 * v / M.si; s += `<text class="ch-s" x="380" y="${y}">${lab}</text><rect class="ch-slot" x="380" y="${y + 8}" width="260" height="22" rx="5"/><rect x="380" y="${y + 8}" width="${w}" height="22" rx="5" fill="${col}"/><text class="ch-m" x="386" y="${y + 24}">${Math.round(v)} mm²</text>`; };
      s += `<text class="ch-b" x="380" y="60">silicon per working chip</text><text class="ch-s" x="380" y="78">(D = ${CH.D} defects/cm², bad dies discarded)</text>`;
      bar(110, 'one big die', M.si, 'var(--bad)'); if (c.n > 1) bar(170, `${c.n} chiplets`, S.si, 'var(--accent)');
      s += `<text class="ch-t" x="380" y="250">Each die yields ${(S.y * 100).toFixed(0)}%${c.n > 1 ? ` vs ${(M.y * 100).toFixed(0)}% for the big one` : ''}.</text><text class="ch-t" x="380" y="272">Small dies are tested first, so</text><text class="ch-t" x="380" y="290">only known-good ones get packaged.</text>`;
    } else if (c.view === '25d') {
      s += `<rect x="40" y="300" width="600" height="36" rx="6" fill="#2f6b3a" opacity=".85"/><text class="ch-w" x="340" y="323" text-anchor="middle">package substrate</text>`;
      s += `<rect x="80" y="270" width="520" height="26" rx="3" fill="${SI}" stroke="var(--ink3)"/><text class="ch-s" x="340" y="288" text-anchor="middle" style="fill:var(--ink)">silicon interposer: thousands of tiny wires</text>`;
      for (let i = 0; i < 26; i++) s += `<circle cx="${92 + i * 20}" cy="298" r="3" fill="var(--on)"/>`;
      s += `<rect x="240" y="190" width="200" height="76" rx="4" fill="#4f86e8"/><text class="ch-w" x="340" y="232" text-anchor="middle">GPU / CPU die</text>`;
      [100, 460].forEach(x => { for (let k = 0; k < 6; k++) s += `<rect x="${x}" y="${250 - k * 14}" width="120" height="12" rx="2" fill="#9b6ad6" opacity="${0.6 + k * 0.06}"/>`; s += `<text class="ch-s" x="${x + 60}" y="${160}" text-anchor="middle">HBM stack</text>`; });
      const g = (t / 900) % 1; s += `<circle cx="${lerp(214, 246, g)}" cy="264" r="4" fill="var(--on)"/><circle cx="${lerp(466, 434, g)}" cy="264" r="4" fill="var(--on)"/>`;
      s += `<text class="ch-t" x="40" y="370">Example: NVIDIA H100 sits beside HBM memory stacks on TSMC's CoWoS interposer.</text>`;
    } else {
      s += `<rect x="40" y="300" width="600" height="36" rx="6" fill="#2f6b3a" opacity=".85"/><text class="ch-w" x="340" y="323" text-anchor="middle">package substrate</text>`;
      s += `<rect x="140" y="230" width="400" height="66" rx="4" fill="#4f86e8"/><text class="ch-w" x="340" y="268" text-anchor="middle">CPU die (8 cores)</text>`;
      const lift = Math.max(0, 1 - ((t / 2500) % 1.4)) * 40;
      s += `<rect x="250" y="${168 - lift}" width="180" height="58" rx="4" fill="#16a394"/><text class="ch-w" x="340" y="${202 - lift}" text-anchor="middle">extra 64 MB cache</text>`;
      for (let i = 0; i < 10; i++) s += `<rect x="${262 + i * 16}" y="226" width="6" height="4" fill="var(--on)"/>`;
      s += `<text class="ch-t" x="40" y="370">Example: AMD's Ryzen 7 5800X3D (2022) stacks an SRAM die on top of the CPU die.</text>`;
    }
    return SVG(680, 400, s);
  }

  // ---------- 8. Moore's law ----------
  const MOORE = [[1971, 2300, 'Intel 4004'], [1978, 29000, 'Intel 8086'], [1985, 275000, 'Intel 386'], [1989, 1.2e6, 'Intel 486'], [1993, 3.1e6, 'Pentium'], [2000, 42e6, 'Pentium 4'], [2006, 291e6, 'Core 2 Duo'], [2020, 16e9, 'Apple M1'], [2022, 80e9, 'NVIDIA H100'], [2022, 114e9, 'Apple M1 Ultra'], [2024, 208e9, 'NVIDIA B200']];
  const fmtN = v => v >= 1e9 ? +(v / 1e9).toPrecision(3) + ' billion' : v >= 1e6 ? +(v / 1e6).toPrecision(3) + ' million' : v.toLocaleString();
  function mooreSVG(m) {
    const X = y => 70 + (y - 1970) / 56 * 570, Y = v => 340 - (Math.log10(v) - 3) / 9 * 310; let s = '';
    for (let e = 3; e <= 12; e++) s += `<line class="ch-gl" x1="70" x2="640" y1="${Y(10 ** e)}" y2="${Y(10 ** e)}"/><text class="ch-s" x="62" y="${Y(10 ** e) + 4}" text-anchor="end">${['1K', '10K', '100K', '1M', '10M', '100M', '1B', '10B', '100B', '1T'][e - 3]}</text>`;
    for (let y = 1970; y <= 2020; y += 10) s += `<text class="ch-s" x="${X(y)}" y="358" text-anchor="middle">${y}</text>`;
    let d = ''; for (let y = 1971; y <= Math.min(2026, m.yr); y += 0.5) d += (y === 1971 ? 'M' : 'L') + X(y).toFixed(1) + ' ' + Y(2300 * 2 ** ((y - 1971) / 2)).toFixed(1);
    s += `<path d="${d}" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 5" fill="none"/>`;
    MOORE.forEach(([y, v, n], i) => { if (y > m.yr) return; const sel = i === m.sel; s += `<g data-id="p${i}"><circle cx="${X(y)}" cy="${Y(v)}" r="${sel ? 9 : 6}" fill="var(--on)" stroke="var(--ink)" stroke-width="${sel ? 2.5 : 1.2}"/><circle cx="${X(y)}" cy="${Y(v)}" r="14" fill="transparent"/></g>`;
      if (sel || i === 0 || i === MOORE.length - 1) s += `<text class="ch-m" x="${X(y) + (y > 2010 ? -16 : 12)}" y="${Y(v) + 4}" ${y > 2010 ? 'text-anchor="end"' : ''} style="paint-order:stroke;stroke:var(--panel);stroke-width:4px">${n}: ${fmtN(v)}</text>`; });
    s += `<line x1="${X(m.yr)}" x2="${X(m.yr)}" y1="30" y2="340" stroke="var(--ink3)" stroke-width="1"/><text class="ch-b" x="80" y="40">${Math.floor(m.yr)} · doubling every 2 years predicts ${fmtN(Math.round(2300 * 2 ** ((Math.min(m.yr, 2026) - 1971) / 2)))}</text>`;
    return SVG(680, 372, s);
  }

  Course.register({
    id: 'chips',
    state: () => ({ sand: 0, L: litho0(), e: { src: 3, w: 40 }, z: -4.5, fet: 'finfet', vg: 1, y: y0w(), c: { n: 4, view: 'top' }, m: { yr: 2026, sel: 0 } }),
    steps: [
      {
        title: 'From sand to wafer', tag: 'Story',
        body: `<p>Every chip starts as <b>sand</b>. Silicon is the second most common element in Earth's crust, but chips need it absurdly <b>pure</b> and as one flawless <b>crystal</b>.</p>
               <p>Click through the five stages from beach to polished <b>wafer</b>.</p>`,
        note: ['Why silicon?', 'It is a <a href="#/transistors">semiconductor</a> you can dope into n- and p-type regions, it grows a perfect insulating oxide (SiO₂) on itself, and it is cheap and plentiful.'],
        scene(api) {
          const st = api.st; let raf;
          const loop = t => { api.svg(sandSVG(st.sand, t)); raf = requestAnimationFrame(loop); };
          const ov = api.overlay(`<button class="sbtn" data-a="prev">◀</button><button class="sbtn pri" data-a="next">Next stage ▶</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.sand = (st.sand + (b.dataset.a === 'next' ? 1 : SAND.length - 1)) % SAND.length; api.refresh(); });
          onId(api, id => { st.sand = +id.slice(1); api.refresh(); });
          raf = requestAnimationFrame(loop); api.onLeave(() => cancelAnimationFrame(raf));
        },
        code: st => ({ title: 'Wafer facts', lines: [C('# a modern 300 mm wafer'), 'diameter   = ' + N('300 mm'), 'thickness  = ' + N('0.775 mm'), 'area       = ' + N('~707 cm²'), 'purity     = ' + N('99.9999999%+'), 'crystal    = one single crystal', '', C('# then ~3 months in the fab:'), C('# hundreds of process steps')], hl: [[], [4], [5], [2], [1, 3]][st.sand] }),
        panel: st => ({ title: 'Stage ' + (st.sand + 1) + ' of 5', rows: SAND.map(([n], i) => ({ k: (i + 1) + '. ' + n, v: i < st.sand ? '✓' : i === st.sand ? 'now' : '', hl: i === st.sand })) }),
      },
      {
        title: 'Photolithography', tag: 'Play',
        body: `<p>Patterns are printed with light, like developing a photo. Coat the wafer in light-sensitive <b>photoresist</b>, shine light through a <b>mask</b>, wash away the exposed resist, then <b>etch</b> or <b>dope</b> only where it's open.</p>
               <p>Click mask cells to design a pattern, then run the steps.</p>`,
        note: ['Over and over', 'A modern chip repeats this cycle with dozens of different masks, building transistors first and then a dozen or more layers of copper wiring above them. It takes about three months.'],
        scene(api) {
          const st = api.st, L = st.L; let stop = null;
          const draw = (f = 1) => api.svg(lithoSVG(L, f));
          const ov = api.overlay(`<button class="sbtn pri" data-a="next">Next step ▶</button><button class="sbtn" data-a="all">▶ Run all</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          const adv = cb => { if (L.step === 6) { L.doped = L.doped.map((d, i) => d || L.mask[i]); L.step = 1; L.layer++; L.mask = L.mask.map(() => Math.random() < 0.45 ? 1 : 0); api.toast(`Layer ${L.layer}: a new mask, the same dance.`); } else L.step++; api.refresh(); stop = anim(api, 900, f => draw(f), () => { draw(1); cb && cb(); }); };
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop && stop();
            if (b.dataset.a === 'next') adv();
            else if (b.dataset.a === 'all') { if (L.step === 6) L.step = 0; const go = () => { if (L.step < 6) adv(go); }; go(); }
            else { Object.assign(L, litho0()); draw(); api.refresh(); } });
          onId(api, id => { stop && stop(); L.mask[+id.slice(1)] ^= 1; L.step = 0; L.doped = L.doped.map(() => 0); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'One patterning cycle', lines: [C('// process recipe (simplified)'), 'grow_oxide(wafer);', 'spin_coat(wafer, resist);', 'expose(wafer, mask[layer]);', 'develop(wafer);   ' + C('// lit resist goes'), 'etch(wafer);      ' + C('// where uncovered'), 'implant(wafer);   ' + C('// dope open areas'), 'strip(wafer);     ' + C('// remove resist')], hl: [st.L.step + 1] }),
        panel: st => ({ title: 'Wafer', rows: [{ k: 'Step', v: st.L.step + ' / 6' }, { k: 'Now', v: LSTEP[st.L.step], hl: true }, { k: 'Layer', v: st.L.layer }, { k: 'Open mask cells', v: st.L.mask.filter(Boolean).length }] }),
      },
      {
        title: 'EUV: light at 13.5 nm', tag: 'Concept',
        body: `<p>You can't print lines much finer than your light allows: roughly <b>k₁·λ/NA</b>. For years fabs used 193 nm ultraviolet. To go smaller they needed <b>extreme ultraviolet (EUV)</b> at <b>13.5 nm</b>.</p>
               <p>Pick a light source and shrink the lines until they blur.</p>`,
        note: ['A wild machine', 'EUV is made by blasting tiny tin droplets with a laser, tens of thousands of times a second. Air absorbs it, so everything runs in vacuum with mirrors instead of lenses. Only ASML makes these machines, at well over $100 million each.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(euvSVG(st.e));
          const ov = api.overlay(`<label class="slider">line width <input type="range" min="0.7" max="2.3" step="0.02" value="${Math.log10(st.e.w)}" style="width:200px"><b>${st.e.w} nm</b></label>`, 'bottom');
          ov.querySelector('input').addEventListener('input', e => { st.e.w = Math.round(10 ** +e.target.value); ov.querySelector('b').textContent = st.e.w + ' nm'; draw(); api.refresh(); });
          onId(api, id => { st.e.src = +id.slice(1); draw(); api.refresh(); if (st.e.src >= 4 && cd(LIGHT[3]) > st.e.w) api.toast('EUV prints what 193 nm light could not (without many extra exposures).'); });
          draw();
        },
        code: st => { const l = LIGHT[st.e.src]; return { title: 'Rayleigh resolution', lines: [C('# smallest half-pitch you can print'), 'CD = k1 × λ / NA', '', `k1 = ${N(K1)}          ${C('# ≥ 0.25 in practice')}`, `λ  = ${N(l[1] + ' nm')}     ${C('# ' + l[0])}`, `NA = ${N(l[2])}         ${C('# lens/mirror aperture')}`, `CD = ${N(cd(l).toFixed(1) + ' nm')}`, '', C(`# target: ${st.e.w} nm → ${cd(l) <= st.e.w ? 'prints' : 'too small'}`)], hl: [6, 8] }; },
        panel: st => { const l = LIGHT[st.e.src]; return { title: l[0], rows: [{ k: 'Wavelength', v: l[1] + ' nm' }, { k: 'NA', v: l[2] }, { k: 'Smallest line', v: '≈ ' + cd(l).toFixed(0) + ' nm', hl: true }, { k: 'In production', v: '~' + l[3] }], foot: 'Below ~40 nm, 193 nm immersion fabs used double and quadruple patterning: several exposures per layer.' }; },
      },
      {
        title: 'What "3 nm" really means', tag: 'Concept',
        body: `<p>Process names like <b>"3 nm"</b> once matched the transistor's gate length. Since the late 1990s they're <b>marketing labels</b> for each new generation: nothing on a 3 nm chip is 3 nm wide. Gates sit about <b>48 nm</b> apart, the finest wires about <b>23 nm</b>.</p>
               <p>Zoom from a hair down to atoms.</p>`,
        note: ['Still amazing', 'Those gates are only about 200 silicon atoms apart, and the insulator under each gate is just a few atoms thick. A modern chip packs well over 100 million transistors per square millimetre.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(scaleSVG(st.z));
          const ov = api.overlay(`<label class="slider">zoom <input type="range" min="-9.2" max="-3.5" step="0.02" value="${st.z}" style="width:260px; direction:rtl"></label><button class="sbtn" data-a="hair">hair</button><button class="sbtn" data-a="gate">gates</button><button class="sbtn" data-a="atom">atoms</button>`, 'bottom');
          const inp = ov.querySelector('input');
          inp.addEventListener('input', e => { st.z = +e.target.value; draw(); api.refresh(); });
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.z = { hair: -3.8, gate: -6.4, atom: -8.6 }[b.dataset.a]; inp.value = st.z; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Sizes, for real', lines: [C('# approximate'), 'human hair          ' + N('~80 µm'), 'red blood cell      ' + N('~7 µm'), 'bacterium (E. coli) ' + N('~2 µm'), 'virus               ' + N('~100 nm'), 'gate pitch, "3 nm"  ' + N('~48 nm'), 'metal pitch         ' + N('~23 nm'), 'DNA width           ' + N('~2 nm'), 'Si–Si bond          ' + N('0.235 nm')], hl: [st.z > -4.7 ? 1 : st.z > -5.6 ? 2 : st.z > -6 ? 3 : st.z > -6.7 ? 4 : st.z > -7.1 ? 5 : st.z > -8.2 ? 7 : 8] }),
        panel: st => ({ title: 'Field of view', rows: [{ k: 'Width', v: (10 ** st.z * 1e9 >= 1000 ? (10 ** st.z * 1e6).toPrecision(3) + ' µm' : (10 ** st.z * 1e9).toPrecision(3) + ' nm'), hl: true }, { k: 'Magnification', v: '≈ ' + Math.round(0.16 / 10 ** st.z).toLocaleString() + '×' }], foot: 'Magnification assumes the view is about 16 cm wide on your screen.' }),
      },
      {
        title: 'Planar → FinFET → gate-all-around', tag: 'Concept',
        body: `<p>A <a href="#/transistors">transistor</a>'s gate switches the channel between source and drain. As transistors shrank, a gate on <b>one side</b> (planar) couldn't fully shut the channel off: current <b>leaked</b>.</p>
               <p>So the channel stood up as a <b>fin</b> (gate on 3 sides), then became stacked <b>nanosheets</b> with the gate on all 4. Switch shapes and the gate voltage.</p>`,
        note: ['Timeline', 'Intel shipped the first FinFETs in 2011–12 (22 nm). Samsung\'s 3 nm (2022) was the first gate-all-around in production; TSMC N2 and Intel 18A followed in 2025.'],
        scene(api) {
          const st = api.st; let raf;
          const loop = t => { api.svg(fetSVG(st.fet, st.vg, t)); raf = requestAnimationFrame(loop); };
          const ov = api.overlay(Object.entries(FET).map(([k, f]) => `<button class="sbtn ${st.fet === k ? 'pri' : ''}" data-f="${k}">${f.name}</button>`).join('') + `<button class="sbtn ${st.vg ? 'pri' : ''}" data-a="vg">gate: ${st.vg ? 'ON' : 'OFF'}</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.f) { st.fet = b.dataset.f; ov.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('pri', x === b)); }
            else { st.vg = st.vg ? 0 : 1; b.textContent = 'gate: ' + (st.vg ? 'ON' : 'OFF'); b.classList.toggle('pri', !!st.vg); if (!st.vg && st.fet === 'planar') api.toast('Gate off, but red electrons still leak through the planar channel.'); }
            api.refresh(); });
          raf = requestAnimationFrame(loop); api.onLeave(() => cancelAnimationFrame(raf));
        },
        code: st => ({ title: 'Gate control', lines: [C('# how much of the channel the gate wraps'), `${st.fet === 'planar' ? '▶' : ' '} planar   1 side   leaky when tiny`, `${st.fet === 'finfet' ? '▶' : ' '} FinFET   3 sides  2011 → today`, `${st.fet === 'gaa' ? '▶' : ' '} GAA      4 sides  2022 →`, '', C('# next idea: CFET, stacking the n- and'), C('# p-type transistors on top of each other')], hl: [{ planar: 1, finfet: 2, gaa: 3 }[st.fet]] }),
        panel: st => { const f = FET[st.fet]; return { title: f.name, rows: [{ k: 'Gate wraps', v: f.sides + ' side' + (f.sides > 1 ? 's' : ''), hl: true }, { k: 'Off-state leakage', v: { 3: 'high', 1: 'low', 0: 'lowest' }[f.leak] }, { k: 'Era', v: f.year }, { k: 'Gate', v: st.vg ? 'on: channel conducts' : 'off' }] }; },
      },
      {
        title: 'Yield vs die size', tag: 'Play',
        body: `<p>Every wafer has a few random <b>defects</b>. Any die that catches one is scrap. Small dies mostly dodge them; huge dies almost always get hit. The fraction that works is the <b>yield</b>.</p>
               <p>Drag the die size and defect density, and sprinkle new defects.</p>`,
        note: ['The model', 'A classic estimate is the Poisson model: yield ≈ e<sup>−D·A</sup>. With D = 0.1 defects/cm², a 1 cm² die yields ~90%, but a 6 cm² die only ~55%.'],
        scene(api) {
          const st = api.st, y = st.y; let stop = null;
          if (!y.pts.length) sprinkle(y);
          const draw = (f = 1) => api.svg(yieldSVG(y, f));
          const ov = api.overlay(`<label class="slider">die <input type="range" min="20" max="800" step="10" value="${y.area}"><b>${y.area} mm²</b></label><label class="slider">defects <input type="range" min="0.02" max="0.6" step="0.02" value="${y.D}"><b>${y.D.toFixed(2)}</b></label><button class="sbtn pri" data-a="go">Sprinkle</button>`, 'bottom');
          const [ia, id] = ov.querySelectorAll('input'), [ba, bd] = ov.querySelectorAll('b');
          ia.addEventListener('input', e => { y.area = +e.target.value; ba.textContent = y.area + ' mm²'; draw(); api.refresh(); });
          id.addEventListener('input', e => { y.D = +e.target.value; bd.textContent = y.D.toFixed(2); sprinkle(y); draw(); api.refresh(); });
          ov.querySelector('button').addEventListener('click', () => { stop && stop(); sprinkle(y); api.refresh(); stop = anim(api, 700, f => draw(f), () => draw(1)); });
          draw();
        },
        code: st => { const S = yieldStats(st.y); return { title: 'Yield, two ways', lines: [C('# Poisson model'), 'D = ' + N(st.y.D.toFixed(2)) + ' / cm²', 'A = ' + N((st.y.area / 100).toFixed(2)) + ' cm²', 'Y = exp(-D * A) = ' + N((S.pred * 100).toFixed(1) + '%'), '', C('# this simulated wafer'), `good / total = ${S.good} / ${S.total}`, `             = ${N((S.total ? S.good / S.total * 100 : 0).toFixed(1) + '%')}`], hl: [3, 7] }; },
        panel: st => { const S = yieldStats(st.y); return { title: 'Wafer economics', rows: [{ k: 'Dies', v: S.total }, { k: 'Good', v: S.good }, { k: 'Yield', v: (S.total ? S.good / S.total * 100 : 0).toFixed(0) + '%', hl: true }, { k: '$ per good die', v: S.good ? '$' + Math.round(WAFER_COST / S.good).toLocaleString() : '–' }], foot: 'Big dies lose twice: fewer fit on a wafer, and more of those are hit.' }; },
      },
      {
        title: 'Chiplets & packaging', tag: 'Deep dive',
        body: `<p>Yield math punishes giant chips, so designers <b>split</b> them into smaller <b>chiplets</b>, test each, and join the good ones inside one package. Fast links, silicon <b>interposers</b> and <b>3D stacking</b> make them act like one chip.</p>
               <p>Split the 600 mm² design and compare how much silicon each working chip costs.</p>`,
        note: ['In your computer', 'AMD Ryzen and EPYC (since 2019) combine CPU chiplets with an I/O die. Apple\'s M1 Ultra fuses two M1 Max dies. Mixing is possible too: cores on the newest node, I/O on a cheaper older one.'],
        scene(api) {
          const st = api.st, c = st.c; let raf;
          const loop = t => { api.svg(chipSVG(c, t)); raf = requestAnimationFrame(loop); };
          const ov = api.overlay([1, 2, 4, 8].map(n => `<button class="sbtn ${c.n === n && c.view === 'top' ? 'pri' : ''}" data-n="${n}">${n === 1 ? 'monolithic' : n + ' chiplets'}</button>`).join('') + `<button class="sbtn ${c.view === '25d' ? 'pri' : ''}" data-v="25d">2.5D</button><button class="sbtn ${c.view === '3d' ? 'pri' : ''}" data-v="3d">3D stack</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.n) { c.n = +b.dataset.n; c.view = 'top'; if (c.n > 1) api.toast(`${c.n} chiplets need ${Math.round(chipStat(c.n).si)} mm² of silicon per working chip, vs ${Math.round(chipStat(1).si)} mm² monolithic.`); }
            else c.view = b.dataset.v;
            ov.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); api.refresh(); });
          raf = requestAnimationFrame(loop); api.onLeave(() => cancelAnimationFrame(raf));
        },
        code: st => { const S = chipStat(st.c.n); return { title: 'Known-good-die math', lines: [C('# 600 mm² of logic, D = 0.2 / cm²'), `n        = ${N(st.c.n)}`, `die area = ${N(Math.round(S.a))} mm²   ${C(st.c.n > 1 ? '# +10% for links' : '')}`, `yield    = exp(-0.2 × ${(S.a / 100).toFixed(2)}) = ${N((S.y * 100).toFixed(0) + '%')}`, `silicon  = n × area / yield`, `         = ${N(Math.round(S.si) + ' mm²')} per chip`, '', C('# bad chiplets are thrown away'), C('# before packaging')], hl: [3, 5] }; },
        panel: st => { const S = chipStat(st.c.n), M = chipStat(1); return { title: st.c.n === 1 ? 'Monolithic' : st.c.n + ' chiplets', rows: [{ k: 'Die area', v: Math.round(S.a) + ' mm²' }, { k: 'Die yield', v: (S.y * 100).toFixed(0) + '%' }, { k: 'Silicon / chip', v: Math.round(S.si) + ' mm²', hl: true }, { k: 'Saving', v: st.c.n > 1 ? Math.round((1 - S.si / M.si) * 100) + '%' : '–' }], foot: 'The catch: chip-to-chip links cost power, latency and area, and advanced packaging is expensive.' }; },
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Sand becomes a perfect crystal; light, masks and chemistry print transistors layer by layer; shapes went planar → FinFET → gate-all-around; yield pushes us to chiplets. The result is <b>Moore's law</b>: press Play. That's the whole machine, from sand to software.</p>`,
        scene(api) {
          const st = api.st; let stop = null;
          const draw = () => api.svg(mooreSVG(st.m));
          const ov = api.overlay(`<button class="sbtn pri" data-a="play">▶ Play 1971 → today</button>`, 'bottom');
          ov.addEventListener('click', () => { stop && stop(); stop = anim(api, 6000, f => { st.m.yr = 1971 + f * 55; const last = MOORE.map((p, i) => [p, i]).filter(([p]) => p[0] <= st.m.yr).pop(); st.m.sel = last ? last[1] : 0; draw(); api.refresh(); }, () => api.toast('From 2,300 to over 200 billion transistors in about 50 years.')); });
          onId(api, id => { st.m.sel = +id.slice(1); draw(); api.refresh(); });
          draw();
        },
        panel: st => { const p = MOORE[st.m.sel]; return { title: p[2], rows: [{ k: 'Year', v: p[0] }, { k: 'Transistors', v: fmtN(p[1]), hl: true }, { k: '× the 4004', v: Math.round(p[1] / 2300).toLocaleString() + '×' }], foot: 'Gordon Moore predicted the doubling in 1965 and revised it to every two years in 1975. Click any dot.' }; },
        quiz: [
          { q: 'In photolithography, what does the mask do?', o: ['It cools the wafer', 'It blocks light so only the pattern exposes the photoresist', 'It adds dopant atoms', 'It polishes the wafer'], a: 1, why: 'Light passes only through the mask\'s open areas; developing then removes the exposed resist so etching or doping hits just those spots.' },
          { q: 'Is anything on a "3 nm" chip 3 nm wide?', o: ['Yes, every transistor', 'Yes, the wires', 'No: it\'s a generation name; gates are ~48 nm apart', 'No: it measures the wafer'], a: 2, why: 'Node names stopped matching physical features in the late 1990s. They now just mark a new generation.' },
          { q: 'Why do big dies cost more per working chip?', o: ['Big dies use more expensive silicon', 'A defect anywhere kills the die, so large dies have lower yield', 'They need more pins', 'EUV can\'t print them'], a: 1, why: 'Yield ≈ e^(−D·A): larger area means a higher chance of catching a defect, and fewer dies fit per wafer.' },
        ],
      },
    ],
  });
})();
