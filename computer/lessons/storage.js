// Lesson · SSDs & Hard Drives
(() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .storage-t{fill:var(--ink);font:700 13px var(--mono)} svg .storage-m{fill:var(--ink2);font:600 11px var(--mono)}
    svg .storage-h{fill:var(--ink);font:800 15px var(--sans)} svg .storage-s{fill:var(--ink2);font:700 10.5px var(--sans);letter-spacing:.1em}
    svg .storage-w{fill:#fff;font:700 12px var(--mono)} svg .storage-big{fill:var(--ink);font:800 26px var(--mono)}
    svg .storage-c{fill:var(--panel);stroke:var(--line);stroke-width:1.5}
    svg .storage-c.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2}
    svg .storage-c.acc{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
    svg .storage-c.bad{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
    svg .storage-c.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3}
    svg .storage-c.dark{fill:var(--face-l);stroke:var(--stroke)} svg .storage-c.fon{fill:var(--on);stroke:#c77f00} svg .storage-c.facc{fill:var(--accent);stroke:var(--accent-ink)}
    svg .storage-k{cursor:pointer}
    svg .storage-sec{stroke:var(--panel2);stroke-width:1.2;cursor:pointer;fill:#8c8f99;transition:fill .2s}
    svg .storage-sec.t1{fill:#9da0a9} svg .storage-sec.t2{fill:#8c8f99} svg .storage-sec.t3{fill:#9da0a9} svg .storage-sec.t0{fill:#8c8f99}
    svg .storage-sec:hover{fill:var(--accent)} svg .storage-sec.q{fill:var(--on-soft)} svg .storage-sec.rd{fill:var(--on)} svg .storage-sec.dn{fill:var(--accent)}
    svg .storage-arm{stroke:var(--ink);stroke-width:9;stroke-linecap:round} svg .storage-head{fill:var(--on);stroke:var(--stroke);stroke-width:1.5}
    svg .storage-e{fill:#4d8dff;stroke:#1d4fb8;stroke-width:1}
    svg .storage-rise{animation:storagerise .7s cubic-bezier(.3,.7,.3,1) both} @keyframes storagerise{from{transform:translateY(var(--dy));opacity:.2}}
    svg .storage-sink{animation:storagesink .6s ease-in both} @keyframes storagesink{to{transform:translateY(80px);opacity:0}}
    svg .storage-flow{stroke:var(--on);stroke-width:5;stroke-dasharray:10 8;animation:flow .5s linear infinite;fill:none}
    svg .storage-ln{stroke:var(--ink3);stroke-width:2;fill:none}
    svg .storage-flash{animation:storageflash .8s} @keyframes storageflash{30%{fill:var(--bad);opacity:.6}}
    svg .storage-strike{stroke:var(--bad);stroke-width:2}`;
  document.head.appendChild(css);

  // the engine gives top overlays the class "top", which collides with the header bar style; drop it
  const ovl = (api, html, pos) => { const o = api.overlay(html, pos); o.classList.remove("top"); return o; };
  const onClick = (api, fn, ev = 'click') => api.stage.addEventListener(ev, e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, e); });
  function paint(api, s) {
    const old = api.stage.querySelector('svg.scene');
    if (!old) { api.svg(s); return; }
    const t = document.createElement('div'); t.innerHTML = s; const n = t.firstElementChild;
    old.setAttribute('viewBox', n.getAttribute('viewBox')); old.innerHTML = n.innerHTML;
  }
  const flat = (api, inner, w = 720, h = 560) => paint(api, `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`);
  const T = (x, y, s, cls = 'storage-t', a = 'middle', ex = '') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${a}" dominant-baseline="central" ${ex}>${s}</text>`;
  const R = (x, y, w, h, cls = '', rx = 8, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="storage-c ${cls}" ${ex}/>`;
  const later = api => { const ids = []; api.onLeave(() => ids.forEach(clearTimeout)); return (fn, ms) => ids.push(setTimeout(fn, ms)); };
  const bitsOf = (n, w = 8) => n.toString(2).padStart(w, '0').split('').map(Number);
  const chr = v => v >= 33 && v < 127 ? String.fromCharCode(v) : '·';
  const fmtT = ns => ns < 1e3 ? ns + ' ns' : ns < 1e6 ? ns / 1e3 + ' µs' : ns / 1e6 + ' ms';

  // hard-disk geometry: 4 tracks × 12 sectors, 7200 RPM
  const C = [250, 300], PV = [560, 470], L = 330, REV_MS = 60000 / 7200, VIS_REV = 1.2; // visual seconds per revolution
  const trackR = t => 85 + t * 30;
  function headAt(r) {
    const dx = PV[0] - C[0], dy = PV[1] - C[1], d = Math.hypot(dx, dy), a = (r * r - L * L + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r * r - a * a));
    const ux = dx / d, uy = dy / d, px = C[0] + a * ux, py = C[1] + a * uy;
    return [px + h * uy, py - h * ux];
  }
  const arc = (r0, r1, a0, a1) => { const p = (r, a) => [C[0] + r * Math.cos(a * Math.PI / 180), C[1] + r * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(1)).join(',');
    return `M${p(r0, a0)} L${p(r1, a0)} A${r1},${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0},${r0} 0 0 0 ${p(r0, a0)} Z`; };

  const FILES = { cat: { n: 'cat.jpg', size: 18432, tint: '#4d8dff' }, notes: { n: 'notes.txt', size: 700, tint: '#3ccf6e' }, song: { n: 'song.mp3', size: 40960, tint: '#ff7a59' } };
  const nblk = f => Math.ceil(FILES[f].size / 4096);

  Course.register({
    id: 'storage',
    state: () => ({
      p: { on: true, ram: [72, 105], ssd: [72, 105], lost: [], cut: 0 },
      hd: { rot: 0, r: trackR(1), q: [], phase: 'idle', t: 0, total: 0, last: null, done: [], batch: '' },
      q: 0, mode: 'SLC', act: null,
      fl: null, wl: { er: Array(8).fill(0), on: false, trim: false, ghosts: false, saves: 0 },
      sp: { human: false, last: null },
      fs: { blocks: Array(32).fill(null), files: {}, sel: null },
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'RAM forgets, storage remembers', tag: 'Concept',
        body: `<p>RAM holds each bit as a tiny electric charge that leaks away in milliseconds, so it must be refreshed constantly. Cut the power and everything is gone. RAM is <b>volatile</b>.</p>
               <p><b>Storage</b> (SSDs, hard disks) is <b>non-volatile</b>: it keeps data with no power at all. Pull the plug and see.</p>`,
        note: ['Cold boot attack', 'In 2008 Princeton researchers showed DRAM actually fades over <b>seconds</b>, longer if chilled with spray-can coolant. They pulled encryption keys out of RAM after a reboot.'],
        scene(api) {
          const st = api.st, p = st.p, at = later(api);
          const draw = pop => {
            Iso.reset(34); let s = '';
            [['RAM', 0, p.ram, true], ['SSD', 4, p.ssd, false]].forEach(([lab, y0, vals, vol]) => {
              s += Iso.box(-2.2, y0 - 0.4, -0.35, 12.2, 2.9, 0.35, { cls: 'board' });
              s += Iso.box(-1.9, y0, 0, 1.3, 2.1, 0.6, { cls: 'plain', extra: Iso.textL(-1.25, y0 + 2.1, 0.3, lab, 'big', 15) });
              vals.forEach((v, r) => bitsOf(v).forEach((b, c) => {
                const k = r * 8 + c, gone = vol && p.lost.includes(k), y = y0 + r * 1.1, x = c * 1.05;
                s += Iso.box(x, y, 0, 0.85, 0.85, gone ? 0.15 : b ? 0.75 : 0.25, { cls: gone ? 'ghost' : 'click ' + (b ? 'on' : '') + (pop === lab + k ? ' pop' : ''), id: lab + ':' + k });
              }));
              vals.forEach((v, r) => { const dead = vol && !p.on && p.lost.length >= 16; s += Iso.pill(9.1, y0 + r * 1.1 + 0.4, 0.3, dead ? '?' : `'${chr(v)}'`, dead ? 'soft' : vol ? 'on' : 'acc'); });
            });
            if (p.on) s += Iso.halo(-1.25, 1, 1.4, 50);
            api.svg(Iso.svg(s, 30));
          };
          onClick(api, id => {
            const [lab, k] = id.split(':'), arr = lab === 'RAM' ? p.ram : p.ssd;
            if (!p.on) return api.toast('The power is off!');
            arr[k >> 3] ^= 1 << (7 - (k & 7)); if (lab === 'RAM') p.lost = p.lost.filter(x => x !== +k); draw(lab + k); api.refresh();
          });
          const o = ovl(api, `<button class="sbtn pri" id="pw">⏻ Power: ${p.on ? 'ON' : 'OFF'}</button><button class="sbtn" id="hi">Save "Hi" to both</button>`, 'bottom');
          o.querySelector('#pw').onclick = e => {
            p.on = !p.on; e.target.textContent = '⏻ Power: ' + (p.on ? 'ON' : 'OFF');
            if (!p.on) {
              const order = [...Array(16).keys()].sort(() => Math.random() - 0.5); p.lost = []; p.cut++;
              const cut = p.cut; order.forEach((k, i) => at(() => { if (!p.on && p.cut === cut) { p.lost.push(k); draw(); if (p.lost.length === 16) { api.refresh(); api.toast('RAM is blank. The SSD still says <b>Hi</b>.'); } } }, 120 + i * 70));
            } else if (p.lost.length) { p.ram = p.ram.map(() => Math.floor(Math.random() * 256)); p.lost = []; api.toast('Power back: RAM wakes up full of random junk'); }
            draw(); api.refresh();
          };
          o.querySelector('#hi').onclick = () => { if (!p.on) return api.toast('The power is off!'); p.ram = [72, 105]; p.ssd = [72, 105]; p.lost = []; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Try it on Linux', lines: ['<span class="c"># /dev/shm is a folder that lives in RAM</span>', '$ echo Hi > /dev/shm/note', '$ echo Hi > ~/note.txt       <span class="c"># on the SSD</span>', '<span class="c"># ...power cut, reboot...</span>', '$ cat ~/note.txt', 'Hi', '$ cat /dev/shm/note', 'cat: /dev/shm/note: No such file or directory'], hl: st.p.on && !st.p.cut ? [1, 2] : st.p.on ? [4, 5, 6, 7] : [3] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Power', v: st.p.on ? 'ON' : 'OFF', hl: !st.p.on }, { k: 'RAM', sub: 'volatile', v: !st.p.on && st.p.lost.length >= 16 ? 'lost' : st.p.ram.map(chr).join('') }, { k: 'SSD', sub: 'non-volatile', v: st.p.ssd.map(chr).join('') }],
          foot: 'Trade-off: RAM is about <b>1,000× faster</b>, storage is cheaper and permanent. Computers use both.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Inside a hard disk', tag: 'Play',
        body: `<p>A hard disk is a stack of magnetic <b>platters</b> spinning at 7200 RPM, with a <b>head</b> on a swinging arm. To read a block, the arm must <b>seek</b> to the right track, then wait for the sector to spin underneath.</p>
               <p>Click any sector, or race 8 neighbouring blocks against 8 random ones. Shown in slow motion.</p>`,
        note: ['Why it matters', 'Each random read costs several milliseconds of pure mechanics, about 100,000× slower than RAM. Databases and file systems from the HDD era were built around avoiding random reads.'],
        scene(api) {
          const st = api.st, hd = st.hd; let raf, last = performance.now(), tick = 0;
          let s = `<circle cx="${C[0]}" cy="${C[1]}" r="206" fill="var(--face-l)" stroke="var(--stroke)" stroke-width="2"/><g id="plat">`;
          for (let t = 0; t < 4; t++) for (let k = 0; k < 12; k++) {
            const a0 = -(k + 1) * 30, b = t * 12 + k, mid = (a0 + 15) * Math.PI / 180, rm = trackR(t);
            s += `<path class="storage-sec t${t}" data-id="${b}" d="${arc(rm - 15, rm + 15, a0 + 1, a0 + 29)}"/>`;
            s += `<text x="${C[0] + rm * Math.cos(mid)}" y="${C[1] + rm * Math.sin(mid)}" class="storage-w" font-size="9" text-anchor="middle" dominant-baseline="central" style="font-size:9px;pointer-events:none">${b}</text>`;
          }
          s += `</g><circle cx="${C[0]}" cy="${C[1]}" r="58" fill="var(--panel)" stroke="var(--stroke)" stroke-width="2"/><circle cx="${C[0]}" cy="${C[1]}" r="12" fill="var(--ink3)"/>`;
          s += `<line id="arm" class="storage-arm" x1="${PV[0]}" y1="${PV[1]}" x2="0" y2="0"/><circle cx="${PV[0]}" cy="${PV[1]}" r="20" fill="var(--face-l)" stroke="var(--stroke)" stroke-width="2"/><rect id="head" class="storage-head" width="22" height="14" rx="3"/>`;
          s += R(500, 70, 200, 120, '', 12) + T(600, 92, 'ELAPSED (real time)', 'storage-s') + `<text id="clk" x="600" y="126" class="storage-big" text-anchor="middle" dominant-baseline="central">0.0 ms</text><text id="ph" x="600" y="164" class="storage-m" text-anchor="middle" dominant-baseline="central">idle</text>`;
          s += T(30, 60, 'slow motion: 1 turn = 8.3 ms', 'storage-m', 'start');
          flat(api, s);
          const plat = api.stage.querySelector('#plat'), arm = api.stage.querySelector('#arm'), head = api.stage.querySelector('#head'), clk = api.stage.querySelector('#clk'), ph = api.stage.querySelector('#ph');
          const secs = [...api.stage.querySelectorAll('.storage-sec')];
          const paintSecs = () => secs.forEach(e => { const b = +e.dataset.id; e.classList.toggle('q', hd.q.includes(b)); e.classList.toggle('rd', hd.cur === b && hd.phase === 'read'); e.classList.toggle('dn', hd.done.includes(b)); });
          const phiH = () => { const [hx, hy] = headAt(hd.r); return Math.atan2(hy - C[1], hx - C[0]) * 180 / Math.PI; };
          const inSec = b => { const k = b % 12, a0 = -(k + 1) * 30; return (((phiH() - hd.rot - a0) % 360) + 360) % 360 < 30; };
          const next = () => {
            if (!hd.q.length) { hd.phase = 'idle'; hd.cur = null; paintSecs(); api.refresh(); return; }
            hd.cur = hd.q.shift(); hd.t = 0; hd.from = hd.r; hd.to = trackR(Math.floor(hd.cur / 12));
            const dt = Math.abs(hd.to - hd.from) / 30; hd.seekMs = dt ? 3 + 2 * dt : 0; hd.phase = 'seek'; hd.was = true; paintSecs();
          };
          const frame = now => {
            const dv = Math.min(0.05, (now - last) / 1000); last = now; const dms = dv / VIS_REV * REV_MS;
            hd.rot = (hd.rot + dv / VIS_REV * 360) % 360;
            if (hd.phase !== 'idle') {
              hd.total += dms; hd.t += dms;
              if (hd.phase === 'seek') { const u = hd.seekMs ? Math.min(1, hd.t / hd.seekMs) : 1; hd.r = hd.from + (hd.to - hd.from) * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)); if (u >= 1) { hd.phase = 'wait'; hd.was = inSec(hd.cur); } }
              else if (hd.phase === 'wait') { const i = inSec(hd.cur); if (i && !hd.was) { hd.phase = 'read'; paintSecs(); } hd.was = i; }
              else if (hd.phase === 'read' && !inSec(hd.cur)) { hd.done.push(hd.cur); hd.last = hd.cur; next(); }
            }
            plat.setAttribute('transform', `rotate(${hd.rot.toFixed(2)} ${C[0]} ${C[1]})`);
            const [hx, hy] = headAt(hd.r); arm.setAttribute('x2', hx); arm.setAttribute('y2', hy);
            head.setAttribute('x', hx - 11); head.setAttribute('y', hy - 7);
            clk.textContent = hd.total.toFixed(1) + ' ms'; ph.textContent = { idle: hd.done.length ? `done: ${hd.done.length} block${hd.done.length > 1 ? 's' : ''}` : 'idle', seek: 'seeking: moving the arm…', wait: 'waiting for the sector to come round…', read: 'reading block ' + hd.cur }[hd.phase];
            if (++tick % 15 === 0) api.refresh();
            raf = requestAnimationFrame(frame);
          };
          const start = (blocks, label) => { hd.q = blocks; hd.done = []; hd.total = 0; hd.batch = label; next(); paintSecs(); api.refresh(); };
          onClick(api, id => { if (hd.phase === 'idle') start([+id], 'one block'); else { hd.q.push(+id); paintSecs(); } });
          const o = ovl(api, `<button class="sbtn pri" id="seq">8 blocks in a row</button><button class="sbtn" id="rnd">8 random blocks</button>`, 'bottom');
          o.querySelector('#seq').onclick = () => { const b0 = 24 + Math.floor(Math.random() * 4); start([...Array(8).keys()].map(i => b0 + i), 'sequential'); };
          o.querySelector('#rnd').onclick = () => { const pool = [...Array(48).keys()].sort(() => Math.random() - 0.5); start(pool.slice(0, 8), 'random'); };
          raf = requestAnimationFrame(frame); api.onLeave(() => cancelAnimationFrame(raf));
        },
        code: st => ({ title: 'Cost of one read', lines: ['time = seek          <span class="c"># move the arm: ~1–10 ms</span>', '     + rotation      <span class="c"># wait for sector: 0–8.3 ms</span>', '     + transfer      <span class="c"># read it: tiny</span>', '', '<span class="c"># 7200 RPM → one turn = 60000/7200 = 8.33 ms</span>'], hl: { seek: [0], wait: [1], read: [2], idle: [] }[st.hd.phase] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Batch', v: st.hd.batch || '—' }, { k: 'Blocks read', v: st.hd.done.length }, { k: 'Total time', v: st.hd.total.toFixed(1) + ' ms', hl: true }, { k: 'Per block', v: st.hd.done.length ? (st.hd.total / st.hd.done.length).toFixed(1) + ' ms' : '—' }],
          foot: 'Typical: 8 blocks in a row ≈ <b>10 ms</b>. 8 random blocks ≈ <b>60–80 ms</b>.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Flash: trapping electrons', tag: 'Concept',
        body: `<p>An SSD has no moving parts. It stores bits in <b>NAND flash</b> cells: transistors with an extra <b>floating gate</b> wrapped in insulator. Push electrons in and they stay trapped for years, even unpowered.</p>
               <p>Program, read and erase the cell. Then switch to <b>TLC</b>, which stores 3 bits by trapping 8 different amounts of charge.</p>`,
        note: ['History', 'Fujio Masuoka invented flash memory at Toshiba in the early 1980s; NAND flash was presented in 1987. It\'s now in every phone, SSD and USB stick.'],
        scene(api) {
          const st = api.st, at = later(api);
          const val = () => st.mode === 'SLC' ? (st.q >= 4 ? '0' : '1') : (7 - st.q).toString(2).padStart(3, '0');
          const draw = (fx = {}) => {
            let s = T(360, 70, 'ONE FLASH CELL (cross-section)', 'storage-s');
            s += `<line x1="360" y1="140" x2="360" y2="228" class="storage-ln"/>` + T(372, 150, 'word line (control voltage)', 'storage-m', 'start');
            s += R(100, 380, 470, 100, 'dark', 6) + T(335, 460, 'silicon', 'storage-w');
            s += R(110, 372, 110, 44, 'ghost', 6) + T(165, 394, 'source', 'storage-m') + R(450, 372, 110, 44, 'ghost', 6) + T(505, 394, 'drain', 'storage-m');
            s += R(240, 228, 190, 46, 'acc', 6) + T(335, 251, 'control gate', 'storage-t');
            s += `<rect x="240" y="274" width="190" height="16" fill="var(--panel2)" stroke="var(--line)"/>`;
            s += R(240, 290, 190, 56, st.q ? 'on' : '', 6) + T(250, 300, 'floating gate', 'storage-m', 'start');
            s += `<rect x="240" y="346" width="190" height="24" fill="var(--panel2)" stroke="var(--line)"/>` + T(335, 358, 'insulator (oxide)', 'storage-m');
            for (let i = 0; i < st.q * 3; i++) {
              const x = 256 + (i % 11) * 16, y = 318 + Math.floor(i / 11) * 14 - (st.q * 3 > 11 ? 0 : -4), isNew = fx.rise && i >= fx.rise;
              s += `<circle cx="${x}" cy="${y}" r="5.5" class="storage-e ${isNew ? 'storage-rise' : ''}" style="--dy:${400 - y}px;animation-delay:${isNew ? (i - fx.rise) * 30 : 0}ms"/>`;
            }
            if (fx.sink) for (let i = 0; i < fx.sink; i++) s += `<circle cx="${256 + (i % 11) * 16}" cy="${318 + Math.floor(i / 11) * 14}" r="5.5" class="storage-e storage-sink"/>`;
            if (fx.read) s += st.q >= (st.mode === 'SLC' ? 4 : 1) && st.mode === 'SLC' || (st.mode === 'TLC' && st.q === 7) ? T(335, 412, '✗ channel blocked: no current', 'storage-t', 'middle', 'style="fill:var(--bad)"') : `<path d="M200 400 H470" class="storage-flow"/>` + T(335, 424, 'current flows →', 'storage-t');
            // threshold gauge
            s += T(640, 214, 'CHARGE', 'storage-s') + R(615, 228, 50, 250, '', 8);
            const lv = st.mode === 'SLC' ? [3.5] : [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5];
            s += `<rect x="619" y="${474 - st.q / 7 * 242}" width="42" height="${st.q / 7 * 242}" rx="5" fill="var(--on)"/>`;
            lv.forEach(l => s += `<line x1="608" x2="672" y1="${474 - l / 7 * 242}" y2="${474 - l / 7 * 242}" stroke="var(--ink3)" stroke-dasharray="3 3"/>`);
            s += R(40, 96, 220, 64, 'acc', 12) + T(150, 116, `STORED (${st.mode})`, 'storage-s') + T(150, 140, val(), 'storage-big');
            flat(api, s);
          };
          const o = ovl(api, `<button class="sbtn pri" id="pg">⚡ Program</button><button class="sbtn" id="rd">Read</button><button class="sbtn" id="er">Erase</button><button class="sbtn" id="md">Mode: ${st.mode}</button>`, 'bottom');
          o.querySelector('#pg').onclick = () => { const was = st.q; st.q = st.mode === 'SLC' ? 7 : Math.min(7, st.q + 1); st.act = 'pg'; draw({ rise: was * 3 }); api.refresh(); if (was === st.q) api.toast('Full! Only an erase can remove charge'); };
          o.querySelector('#rd').onclick = () => { st.act = 'rd'; draw({ read: true }); api.refresh(); api.toast('Read: <b>' + val() + '</b>'); at(() => draw(), 1600); };
          o.querySelector('#er').onclick = () => { const n = st.q * 3; st.q = 0; st.act = 'er'; draw({ sink: n }); api.refresh(); };
          o.querySelector('#md').onclick = e => { st.mode = st.mode === 'SLC' ? 'TLC' : 'SLC'; st.q = 0; e.target.textContent = 'Mode: ' + st.mode; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'How the cell is driven', lines: ['<span class="k">program</span>: ~20 V on the control gate', '         → electrons tunnel INTO the floating gate', '<span class="k">erase</span>:   high voltage on the silicon', '         → electrons tunnel OUT', '<span class="k">read</span>:    small voltage on the gate', '         current flows?  yes → 1   no → 0'], hl: { pg: [0, 1], er: [2, 3], rd: [4, 5] }[st.act] || [] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Mode', sub: st.mode === 'SLC' ? '1 bit per cell' : '3 bits per cell', v: st.mode }, { k: 'Charge level', v: st.q + ' / 7', hl: st.q > 0 }, { k: 'Value', v: st.mode === 'SLC' ? (st.q >= 4 ? '0' : '1') : (7 - st.q).toString(2).padStart(3, '0') }],
          foot: 'More bits per cell = cheaper, but the charge levels sit closer together, so cells are slower and wear out sooner.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Pages, blocks & erase-before-write', tag: 'Play',
        body: `<p>Flash cells are grouped into <b>pages</b> (~16 KB, the unit you write) and <b>blocks</b> (hundreds of pages, the unit you erase). A page can't be overwritten: it must be <b>erased first</b>, and only a whole block can be erased.</p>
               <p>So editing a file writes a <b>new copy</b> elsewhere and marks the old page stale. Keep editing and watch garbage collection kick in.</p>`,
        note: ['The hidden translator', 'The SSD\'s controller runs a <b>flash translation layer</b>: a map from the block numbers your OS asks for to wherever the data really sits today.'],
        scene(api) {
          const st = api.st;
          if (!st.fl) st.fl = { b: [[0, 1, 2, 3].map(i => ({ l: 'ABCD'[i], v: 1, s: 'ok' })), [null, null, null, null], [null, null, null, null]], er: [0, 0, 0], host: 4, flash: 4, last: null, gc: null };
          const f = st.fl;
          const free = () => f.b.flat().filter(x => !x).length;
          const draw = () => {
            let s = T(360, 70, 'WHERE THE FILE REALLY LIVES', 'storage-s');
            const where = {}; f.b.forEach((bl, i) => bl.forEach((pg, j) => { if (pg && pg.s === 'ok') where[pg.l] = `blk ${i} pg ${j}`; }));
            'ABCD'.split('').forEach((l, i) => s += R(70 + i * 148, 84, 136, 32, '', 8) + T(138 + i * 148, 100, `${l} → ${where[l]}`, 'storage-m'));
            f.b.forEach((bl, i) => {
              const x = 62 + i * 205;
              s += R(x, 138, 186, 316, f.gc === i ? 'bad' : '', 12, f.gc === i ? 'class="storage-c storage-flash"' : '') + T(x + 93, 158, 'BLOCK ' + i, 'storage-s');
              bl.forEach((pg, j) => {
                const y = 172 + j * 66, cls = !pg ? 'ghost' : pg.s === 'ok' ? (f.last === i + '-' + j ? 'fon' : 'acc') : 'bad';
                s += R(x + 14, y, 158, 54, cls, 8) + T(x + 93, y + 27, !pg ? 'free' : pg.l + pg.v + (pg.s === 'ok' ? '' : '  stale'), !pg ? 'storage-m' : f.last === i + '-' + j ? 'storage-w' : 'storage-t');
                if (pg && pg.s !== 'ok') s += `<line x1="${x + 40}" x2="${x + 146}" y1="${y + 27}" y2="${y + 27}" class="storage-strike"/>`;
              });
              s += T(x + 93, 474, `erased ${f.er[i]}×`, 'storage-m');
            });
            s += T(360, 512, `free pages: ${free()}   ·   you wrote ${f.host}   ·   flash actually wrote ${f.flash}`, 'storage-t');
            flat(api, s);
          };
          const place = pg => { for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) if (!f.b[i][j]) { f.b[i][j] = pg; f.flash++; return i + '-' + j; } };
          const gc = () => {
            let vi = -1, best = 0; f.b.forEach((bl, i) => { const n = bl.filter(p => p && p.s !== 'ok').length; if (n > best) { best = n; vi = i; } });
            if (vi < 0) return;
            const keep = f.b[vi].filter(p => p && p.s === 'ok'); f.b[vi] = [null, null, null, null]; f.er[vi]++;
            keep.forEach(p => place(p));
            f.gc = vi; api.toast(`♻️ Garbage collection: copied ${keep.length} live page${keep.length === 1 ? '' : 's'}, erased block ${vi}`);
          };
          const edit = l => {
            f.gc = null;
            f.b.forEach(bl => bl.forEach(p => { if (p && p.l === l && p.s === 'ok') { p.s = 'stale'; f.ver = p.v; } }));
            f.host++; f.last = place({ l, v: f.ver + 1, s: 'ok' });
            if (free() < 2) gc();
            draw(); api.refresh();
          };
          const o = ovl(api, 'ABCD'.split('').map(l => `<button class="sbtn ${l === 'A' ? 'pri' : ''}" data-l="${l}">Edit ${l}</button>`).join('') + `<button class="sbtn" id="rs">Reset</button>`, 'bottom');
          o.querySelectorAll('[data-l]').forEach(b => b.onclick = () => edit(b.dataset.l));
          o.querySelector('#rs').onclick = () => { st.fl = null; api.stage.innerHTML = ''; this.scene(api); };
          draw();
        },
        code: st => ({ title: 'Flash translation layer (simplified)', lines: ['<span class="k">def</span> write(lpage, data):', '    old = map[lpage]', '    new = next_free_page()   <span class="c"># never in place!</span>', '    flash.program(new, data)', '    map[lpage] = new', '    mark_stale(old)', '&nbsp;&nbsp;&nbsp;&nbsp;<span class="k">if</span> free_pages() &lt; <span class="n">2</span>:', '        garbage_collect()     <span class="c"># copy live, erase</span>'], hl: st.fl && st.fl.gc != null ? [6, 7] : st.fl && st.fl.last ? [2, 3, 4, 5] : [] }),
        panel: st => { const f = st.fl || { host: 4, flash: 4 }; return { title: 'Live state', rows: [{ k: 'You wrote', sub: 'pages', v: f.host }, { k: 'Flash wrote', sub: 'incl. GC copies', v: f.flash }, { k: 'Write amplification', v: (f.flash / f.host).toFixed(2) + '×', hl: true }],
          foot: 'Every extra copy wears the flash a little. That\'s why controllers try hard to keep write amplification near 1.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Wear leveling & TRIM', tag: 'Deep dive',
        body: `<p>Each erase damages the insulator a little; a TLC block survives only a few thousand erases. If a game rewrites its save file to the same block, that block dies first. <b>Wear leveling</b> spreads writes across all blocks.</p>
               <p><b>TRIM</b>: when you delete a file, the OS tells the SSD which blocks are now garbage, so it stops copying dead data around.</p>`,
        note: ['How long will my SSD last?', 'Drives list an endurance rating in <b>TBW</b> (terabytes written). A typical 1 TB consumer SSD is rated around 600 TBW: over 300 GB written every day for five years.'],
        scene(api) {
          const st = api.st, w = st.wl, LIM = 3000;
          const color = e => { const u = Math.min(1, e / LIM); return `hsl(${Math.round(140 - 140 * u)} 70% ${u >= 1 ? 45 : 55}%)`; };
          const draw = () => {
            Iso.reset(34); let s = Iso.box(-0.6, -0.6, -0.35, 8 * 1.35 + 0.5, 2.4, 0.35, { cls: 'board' });
            w.er.forEach((e, i) => {
              const h = 0.25 + 3 * Math.min(1, e / LIM), x = i * 1.35;
              s += `<g style="--tint:${color(e)}">` + Iso.box(x, 0, 0, 1.05, 1.05, h, { cls: 'tint', extra: Iso.textL(x + 0.52, 1.05, Math.min(0.5, h / 2), 'B' + i, '', 11) }) + '</g>';
              if (w.ghosts && i >= 4 && i <= 6) s += Iso.box(x, 0, h, 1.05, 1.05, 0.5, { cls: 'ghost' });
            });
            const mx = w.er.indexOf(Math.max(...w.er));
            if (w.er[mx] > 0) s += Iso.pill(mx * 1.35 + 0.52, 0.52, 0.25 + 3 * Math.min(1, w.er[mx] / LIM), w.er[mx] >= LIM ? '✗ worn out' : w.er[mx] + ' erases', w.er[mx] >= LIM ? '' : 'on', 40);
            if (w.ghosts) s += Iso.pill(6.75, 0.52, 1.5, 'deleted data (SSD doesn\'t know)', 'soft', 50);
            api.svg(Iso.svg(s, 40, 560, 400));
          };
          const o = ovl(api, `<button class="sbtn pri" id="sv">💾 Save ×500</button><button class="sbtn" id="wl">Leveling: ${w.on ? 'ON' : 'OFF'}</button><button class="sbtn" id="del">🗑 Delete file</button><button class="sbtn" id="tr">TRIM: ${w.trim ? 'ON' : 'OFF'}</button><button class="sbtn" id="rs">Reset</button>`, 'bottom');
          o.querySelector('#sv').onclick = () => {
            w.saves += 500;
            if (!w.on) { const was = w.er[0]; w.er[0] = Math.min(LIM, w.er[0] + 500); if (w.er[0] >= LIM && was < LIM) api.toast('💀 Block 0 worn out! Turn on wear leveling and reset'); }
            else for (let k = 0; k < 10; k++) { const i = w.er.indexOf(Math.min(...w.er)); w.er[i] = Math.min(LIM, w.er[i] + 50); }
            draw(); api.refresh();
          };
          o.querySelector('#wl').onclick = e => { w.on = !w.on; e.target.textContent = 'Leveling: ' + (w.on ? 'ON' : 'OFF'); api.refresh(); };
          o.querySelector('#del').onclick = () => { if (w.trim) api.toast('🧹 OS sends TRIM: the SSD forgets those blocks at once'); else { w.ghosts = true; api.toast('Deleted… but the SSD still thinks those pages hold data'); } draw(); api.refresh(); };
          o.querySelector('#tr').onclick = e => { w.trim = !w.trim; e.target.textContent = 'TRIM: ' + (w.trim ? 'ON' : 'OFF'); if (w.trim && w.ghosts) { w.ghosts = false; api.toast('fstrim: 3 blocks trimmed'); } draw(); api.refresh(); };
          o.querySelector('#rs').onclick = () => { w.er = Array(8).fill(0); w.saves = 0; w.ghosts = false; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'TRIM on Linux', lines: ['<span class="c"># tell the SSD which blocks are free</span>', '$ sudo fstrim -v /', '<span class="c"># most distros run it weekly:</span>', '$ systemctl enable fstrim.timer', '', '<span class="c"># check drive wear (smartmontools)</span>', '$ sudo smartctl -a /dev/nvme0 | grep Used', 'Percentage Used:   <span class="n">3%</span>'], hl: st.wl.trim ? [1, 3] : [6, 7] }),
        panel: st => { const w = st.wl, mx = Math.max(...w.er); return { title: 'Live state', rows: [{ k: 'Saves written', v: w.saves }, { k: 'Wear leveling', v: w.on ? 'ON' : 'OFF', hl: w.on }, { k: 'Most worn block', v: mx + ' / 3000', hl: mx >= 3000 }, { k: 'Dead data still copied', v: w.ghosts ? '3 blocks' : 'none' }],
          foot: 'Real controllers also keep ~7% or more spare blocks hidden (over-provisioning) to replace worn ones.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'How fast is each?', tag: 'Big idea',
        body: `<p>Every layer of memory is roughly <b>100 to 1000 times</b> slower than the one above it. Click a row to send a request, or race them all.</p>
               <p>Then turn on <b>human scale</b>: pretend one nanosecond is one second.</p>`,
        note: ['Bandwidth too', 'Reading a big file in order: a hard disk does about 200 MB/s, a SATA SSD ~550 MB/s, and a PCIe 4.0 NVMe SSD up to ~7 GB/s.'],
        scene(api) {
          const st = api.st, sp = st.sp; let raf = null; const runs = {};
          const ROWS = [['L1 cache', 1, 'inside the CPU'], ['RAM', 100, 'DRAM'], ['NVMe SSD', 50000, 'random 4 KB read'], ['Hard disk', 10000000, 'seek + rotation']];
          const HUM = ['1 second', '1.7 minutes', '14 hours', '4 months'];
          const X0 = 190, X1 = 680, lx = ns => X0 + (Math.log10(ns) + 1) / 9 * (X1 - X0);
          const draw = () => {
            let s = T(360, 74, 'LATENCY  (log scale: each tick = 10× slower)', 'storage-s');
            ['0.1 ns', '1 ns', '10', '100 ns', '1 µs', '10', '100 µs', '1 ms', '10', '100 ms'].forEach((l, i) => { const x = X0 + i / 9 * (X1 - X0); s += `<line x1="${x}" x2="${x}" y1="96" y2="440" stroke="var(--line)"/>` + T(x, 454, l, 'storage-m'); });
            ROWS.forEach(([n, ns, sub], i) => {
              const y = 112 + i * 82, r = runs[i];
              s += `<g class="storage-k" data-id="r${i}">` + R(30, y, 150, 60, sp.last === i ? 'on' : '', 10) + T(44, y + 22, n, 'storage-h', 'start') + T(44, y + 42, sub, 'storage-m', 'start') + '</g>';
              s += `<rect x="${X0}" y="${y + 16}" width="${lx(ns) - X0}" height="28" rx="6" fill="${['var(--accent)', '#4d8dff', '#ffb52e', 'var(--bad)'][i]}" opacity=".85"/>`;
              s += lx(ns) > 560 ? T(lx(ns) - 10, y + 30, sp.human ? HUM[i] : fmtT(ns), 'storage-t', 'end', 'style="fill:#fff"') : T(lx(ns) + 10, y + 30, sp.human ? HUM[i] : fmtT(ns), 'storage-t', 'start');
              s += `<circle id="d${i}" cx="${r ? X0 : -30}" cy="${y + 30}" r="9" fill="var(--panel)" stroke="var(--ink)" stroke-width="2.5"/>`;
            });
            s += T(360, 492, sp.human ? 'If 1 ns were 1 second, a hard-disk read would take a whole school term.' : 'Click a row, or race them all.', 'storage-t');
            flat(api, s);
          };
          const anim = now => {
            let any = false;
            Object.entries(runs).forEach(([i, r]) => {
              const u = Math.min(1, (now - r.t0) / r.dur), d = api.stage.querySelector('#d' + i); any = any || u < 1;
              if (d) d.setAttribute('cx', X0 + (lx(ROWS[i][1]) - X0) * u);
              if (u >= 1 && !r.done) { r.done = true; }
            });
            raf = any ? requestAnimationFrame(anim) : null;
          };
          const go = list => { draw(); const t0 = performance.now(); list.forEach(i => runs[i] = { t0, dur: 300 + 520 * Math.log10(ROWS[i][1]), done: false }); if (!raf) raf = requestAnimationFrame(anim); };
          onClick(api, id => { sp.last = +id.slice(1); go([sp.last]); api.refresh(); });
          const o = ovl(api, `<button class="sbtn pri" id="race">🏁 Race all four</button><button class="sbtn" id="hum">Human scale: ${sp.human ? 'ON' : 'OFF'}</button>`, 'bottom');
          o.querySelector('#race').onclick = () => { sp.last = null; go([0, 1, 2, 3]); api.refresh(); };
          o.querySelector('#hum').onclick = e => { sp.human = !sp.human; e.target.textContent = 'Human scale: ' + (sp.human ? 'ON' : 'OFF'); draw(); api.refresh(); };
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => ({ title: 'Numbers every programmer should know', lines: ['L1 cache read           <span class="n">1</span> ns', 'RAM read              <span class="n">100</span> ns', 'NVMe SSD 4 KB read     <span class="n">~50</span> µs', 'Hard disk seek        <span class="n">~10</span> ms'], hl: st.sp.last != null ? [st.sp.last] : [0, 1, 2, 3] }),
        panel: st => ({ title: st.sp.human ? 'If 1 ns = 1 s' : 'Typical latency', rows: [['L1 cache', '1 ns', '1 s'], ['RAM', '100 ns', '1.7 min'], ['NVMe SSD', '~50 µs', '14 h'], ['Hard disk', '~10 ms', '4 months']].map((r, i) => ({ k: r[0], v: st.sp.human ? r[2] : r[1], hl: st.sp.last === i })),
          foot: 'These are rough, typical figures; real drives vary a lot.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Files are stored as blocks', tag: 'Play',
        body: `<p>A drive is just a long row of numbered <b>blocks</b>, usually 4 KB each. A file is a list of blocks; the file system remembers which.</p>
               <p>Save and delete files and watch them fill the gaps. Click a coloured block to see its whole file. Even a tiny file takes a <b>whole block</b>.</p>`,
        note: ['Fragmentation', 'After lots of deletes, new files land in scattered holes. On a hard disk that means extra seeks, which is why Windows shipped a "defragmenter". SSDs don\'t care: every block is equally fast.'],
        scene(api) {
          const st = api.st, fs = st.fs;
          const draw = pop => {
            Iso.reset(32); let s = Iso.box(-0.5, -0.5, -0.35, 8 * 1.15 + 0.4, 4 * 1.15 + 0.4, 0.35, { cls: 'board' });
            for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
              const b = r * 8 + c, f = fs.blocks[b], sel = f && f === fs.sel, h = f ? (sel ? 1.15 : 0.7) : 0.2;
              s += (f ? `<g style="--tint:${FILES[f].tint}">` : '') + Iso.box(c * 1.15, r * 1.15, 0, 1, 1, h, { cls: (f ? 'click tint' : 'plain') + (pop === f ? ' pop' : ''), id: f ? 'b' + b : null, extra: f ? Iso.textL(c * 1.15 + 0.5, r * 1.15 + 1, h / 2, b, '', 10) : '' }) + (f ? '</g>' : '');
            }
            if (fs.sel && fs.files[fs.sel]) { const b0 = fs.files[fs.sel][0]; s += Iso.pill((b0 % 8) * 1.15 + 0.5, Math.floor(b0 / 8) * 1.15 + 0.5, 1.15, FILES[fs.sel].n + ': blocks ' + fs.files[fs.sel].join(','), 'acc', 50); }
            api.svg(Iso.svg(s, 40));
          };
          const toggle = f => {
            if (fs.files[f]) { fs.files[f].forEach(b => fs.blocks[b] = null); delete fs.files[f]; if (fs.sel === f) fs.sel = null; draw(); }
            else {
              const free = fs.blocks.map((x, i) => x ? -1 : i).filter(i => i >= 0), n = nblk(f);
              if (free.length < n) return api.toast('Disk full!');
              fs.files[f] = free.slice(0, n); fs.files[f].forEach(b => fs.blocks[b] = f); fs.sel = f; draw(f);
              if (fs.files[f].some((b, i) => i && b !== fs.files[f][i - 1] + 1)) api.toast(`${FILES[f].n} is <b>fragmented</b>: it had to fill the gaps`);
            }
            buttons(); api.refresh();
          };
          const o = ovl(api, '', 'bottom');
          const buttons = () => { o.innerHTML = Object.keys(FILES).map(f => `<button class="sbtn ${fs.files[f] ? '' : 'pri'}" data-f="${f}">${fs.files[f] ? '🗑 Delete' : '💾 Save'} ${FILES[f].n}</button>`).join(''); o.querySelectorAll('button').forEach(b => b.onclick = () => toggle(b.dataset.f)); };
          onClick(api, id => { fs.sel = fs.blocks[+id.slice(1)]; draw(); api.refresh(); });
          buttons(); draw();
        },
        code: st => {
          const f = st.fs.sel && st.fs.files[st.fs.sel] ? st.fs.sel : null;
          if (!f) return { title: 'Ask the file system', lines: ['<span class="c"># save a file, then click one of its blocks</span>', '$ stat &lt;file&gt;', '$ ls -ls &lt;file&gt;'] };
          const F = FILES[f], n = nblk(f);
          return { title: 'Ask the file system', lines: [`$ stat ${F.n}`, `  Size: <span class="n">${F.size}</span>   Blocks: <span class="n">${n * 8}</span>   IO Block: <span class="n">4096</span>`, `<span class="c"># "Blocks" counts 512-byte units: ${n} × 4 KB = ${n * 8}</span>`, `$ ls -ls ${F.n}`, `<span class="n">${n * 4}</span> -rw-r--r-- 1 me me ${F.size} ${F.n}`, `<span class="c"># first column: KB actually used on disk</span>`], hl: [1, 4] };
        },
        panel: st => ({ title: 'Files', rows: Object.keys(FILES).map(f => ({ k: FILES[f].n, sub: (FILES[f].size / 1024).toFixed(1).replace('.0', '') + ' KB', v: st.fs.files[f] ? nblk(f) + ' block' + (nblk(f) > 1 ? 's' : '') : '—', hl: st.fs.sel === f })),
          foot: `Free blocks: <b>${st.fs.blocks.filter(x => !x).length}</b> of 32. notes.txt is only 700 bytes but still takes 4096.` }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>RAM is fast and forgetful; storage is slow and permanent. Next: how the CPU actually talks to drives and other devices, over <b>buses</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Why are random reads so slow on a hard disk?', o: ['The data is compressed', 'The arm must move and the platter must spin round to the sector', 'The disk has to erase first', 'Magnetism is slow to read'], a: 1, why: 'Seek plus rotational delay: several milliseconds of mechanics per read.' },
          { q: 'Why can\'t an SSD simply overwrite a page in place?', o: ['Flash must be erased first, and erases work only on whole blocks', 'Pages are read-only forever', 'The OS forbids it', 'It would be too fast'], a: 0, why: 'So it writes the new version elsewhere and cleans up later (garbage collection).' },
          { q: 'On a file system with 4 KB blocks, how much disk does a 1-byte file use?', o: ['1 byte', '512 bytes', '4 KB', 'Nothing'], a: 2, why: 'Space is handed out in whole blocks.' },
        ],
        scene(api) {
          Iso.reset(34); let s = Iso.box(-0.6, -0.6, -0.35, 12.8, 3.4, 0.35, { cls: 'board' });
          [['RAM', '#4d8dff', 0.9], ['SSD', '#ffb52e', 1.6], ['HDD', '#ff7a59', 2.4]].forEach(([n, c, h], i) => {
            s += `<g style="--tint:${c}">` + Iso.box(i * 4.3, 0, 0, 2.4, 2.2, h, { cls: "tint", extra: Iso.textL(i * 4.3 + 1.2, 2.2, h / 2, n, 'big', 18) }) + '</g>';
          });
          s += Iso.pill(1.2, 1.1, 0.9, "100 ns, volatile", "acc", 40) + Iso.pill(5.5, 1.1, 1.6, '~50 µs, flash', 'on', 40) + Iso.pill(9.8, 1.1, 2.4, '~10 ms, spinning', '', 40);
          api.svg(Iso.svg(s, 40));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Volatile vs not', sub: 'RAM forgets', v: 'power' }, { k: 'Hard disk', sub: 'seek + rotation', v: '~10 ms' }, { k: 'Flash cell', sub: 'trapped electrons', v: 'SLC/TLC' }, { k: 'Erase before write', sub: 'pages vs blocks', v: 'GC' }, { k: 'Wear leveling, TRIM', sub: 'make flash last', v: 'TBW' }, { k: 'Files', sub: 'lists of blocks', v: '4 KB' }] }),
      },
    ],
  });
})();
