// OS course · Crash Consistency
(() => {
  if (!document.getElementById('jn-css')) {
    const css = document.createElement('style'); css.id = 'jn-css';
    css.textContent = `svg .jn-t{fill:var(--ink);font:600 12px var(--sans)} svg .jn-b{fill:var(--ink);font:800 14px var(--sans)} svg .jn-h{fill:var(--ink);font:800 16px var(--sans)}
      svg .jn-s{fill:var(--ink2);font:600 11px var(--mono)} svg .jn-m{fill:var(--ink);font:700 12px var(--mono)} svg .jn-w{fill:#fff;font:700 12px var(--mono)} svg .jn-wb{fill:#fff;font:800 14px var(--sans)}
      svg .jn-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .jn-r.alt{fill:var(--panel2)} svg .jn-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .jn-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .jn-r.full{fill:var(--accent);stroke:var(--accent)} svg .jn-r.hot{fill:var(--on);stroke:var(--on)}
      svg .jn-r.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg .jn-r.badf{fill:var(--bad);stroke:var(--bad)} svg .jn-r.ok{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2}
      svg .jn-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .jn-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg .jn-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .jn-l.acc{stroke:var(--accent);stroke-width:2.5} svg .jn-l.on{stroke:var(--on);stroke-width:3} svg .jn-l.thin{stroke-width:1;stroke:var(--line)}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover .jn-r{stroke:var(--accent);stroke-width:2.5}
      svg .jn-pop{animation:jn-pop .45s cubic-bezier(.2,1.6,.4,1)} @keyframes jn-pop{from{transform:translateY(-8px);opacity:.3}}`;
    document.head.appendChild(css);
  }
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
    <marker id="jn-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
    <marker id="jn-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker></defs>${s}</svg>`;
  const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="jn-r ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
  const T = (x, y, s, c = 'jn-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
  const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="jn-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
  const K = s => `<span class="k">${s}</span>`, C = s => `<span class="c">${s}</span>`, N = s => `<span class="n">${s}</span>`, S = s => `<span class="s">${s}</span>`;

  // three blocks: B = data bitmap, I = inode, D = data block
  const BLK = { B: ['data bitmap', 'block 5 free', 'block 5 USED'], I: ['inode 12', 'size 4K → [4]', 'size 8K → [4,5]'], D: ['data block 5', '(old garbage)', '"new text…"'] };
  // OSTEP's crash cases: which of the three writes reached the disk
  const VERDICT = {
    '': ['ok', 'Nothing written', 'As if the append never happened. Data lost, but the file system is consistent.'],
    'D': ['ok', 'Only the data block', 'Nobody points at block 5, so it is just invisible. Consistent (the user\'s data is lost).'],
    'I': ['bad', 'Only the inode', 'Inode points at block 5, which holds garbage AND the bitmap says it\'s free. Garbage reads + inconsistency.'],
    'B': ['bad', 'Only the bitmap', 'Block 5 is marked used but nothing points to it: a space leak, forever.'],
    'BI': ['bad', 'Inode + bitmap', 'Metadata agrees, but block 5 still holds old garbage: the file now contains junk.'],
    'ID': ['bad', 'Inode + data', 'File reads fine, but the bitmap says block 5 is free: it will be handed to another file!'],
    'BD': ['bad', 'Bitmap + data', 'Block 5 used and full of data, but no inode points at it: leaked.'],
    'BID': ['ok', 'All three', 'The append completed. Consistent.'],
  };
  const key = w => ['B', 'I', 'D'].filter(k => w[k]).join('');

  // journal transaction plans per mode
  const PLANS = {
    ordered: [['home', 'D', 'write data block to its home'], ['j', 'TxB', 'journal: transaction begin (tid 7)'], ['j', 'I', 'journal: log new inode'], ['j', 'B', 'journal: log new bitmap'], ['j', 'TxE', 'journal: COMMIT (after a flush)'], ['home', 'I', 'checkpoint: inode to its home'], ['home', 'B', 'checkpoint: bitmap to its home'], ['free', '', 'free the journal space']],
    journal: [['j', 'TxB', 'journal: transaction begin (tid 7)'], ['j', 'I', 'journal: log new inode'], ['j', 'B', 'journal: log new bitmap'], ['j', 'D', 'journal: log the data block too'], ['j', 'TxE', 'journal: COMMIT (after a flush)'], ['home', 'I', 'checkpoint: inode home'], ['home', 'B', 'checkpoint: bitmap home'], ['home', 'D', 'checkpoint: data home'], ['free', '', 'free the journal space']],
    writeback: [['j', 'TxB', 'journal: transaction begin (tid 7)'], ['j', 'I', 'journal: log new inode'], ['j', 'B', 'journal: log new bitmap'], ['j', 'TxE', 'journal: COMMIT'], ['home', 'I', 'checkpoint: inode home'], ['home', 'B', 'checkpoint: bitmap home'], ['home', 'D', 'data written whenever (no ordering!)'], ['free', '', 'free the journal space']],
  };
  function jnState(mode, k) { // after executing steps [0..k)
    const S = { home: { B: 0, I: 0, D: 0 }, j: [] };
    PLANS[mode].slice(0, k).forEach(([where, b]) => { if (where === 'home') S.home[b] = 1; else if (where === 'j') S.j.push(b); else S.j = []; });
    return S;
  }

  // CoW tree
  const TREE0 = () => ({ ver: { root: 'R', A: 'A', B: 'B', l1: '1', l2: '2', l3: '3', l4: '4' }, step: 0, sb: 'R', snaps: [], crashed: false });

  Course.register({
    id: 'journaling',
    state: () => ({ ram: false, flushed: { B: 0, I: 0, D: 0 }, order: [], w: { B: 1, I: 1, D: 0 }, fk: -1, fixed: false, disk: 2,
      jm: 'ordered', jk: 0, crash: false, rec: null, cow: TREE0(), fs: { recs: [], t: 0, lost: 0, fsyncs: 0 } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'One append, three writes', tag: 'Concept',
        body: `<p>Appending one 4 KB block to a file means updating <b>three</b> separate places on disk: the <b>data bitmap</b> (block 5 is now used), the file's <b>inode</b> (new size, new pointer) and the <b>data block</b> itself.</p>
               <p>The disk can only write one block at a time, in whatever order it likes. Append, then flush.</p>`,
        note: ['Recap', 'Writes first land in the <b>page cache</b> in RAM. The kernel flushes them to disk later, and the drive may reorder them again internally.'],
        scene(api) {
          const st = api.st; let T1 = [];
          const box = (x, y, k, ver, cls) => R(x, y, 190, 66, cls, 10) + T(x + 12, y + 22, BLK[k][0], 'jn-b', 'start') + T(x + 12, y + 46, BLK[k][ver ? 2 : 1], ver ? 'jn-m' : 'jn-s', 'start');
          const draw = () => {
            let s = R(20, 20, 650, 120, 'alt', 14) + T(36, 42, 'RAM · page cache', 'jn-s', 'start');
            ['B', 'I', 'D'].forEach((k, i) => { const x = 40 + i * 210; s += st.ram && !st.flushed[k] ? box(x, 58, k, 1, 'on') : R(x, 58, 190, 66, 'ghost', 10) + T(x + 95, 96, st.flushed[k] ? 'clean (on disk)' : '—', 'jn-s'); });
            s += R(20, 220, 650, 120, 'dark', 14) + T(36, 242, 'DISK', 'jn-w', 'start');
            ['B', 'I', 'D'].forEach((k, i) => { const x = 40 + i * 210; s += box(x, 258, k, st.flushed[k], st.flushed[k] ? 'acc' : ''); });
            st.order.forEach((k, n) => { const i = 'BID'.indexOf(k), x = 135 + i * 210; s += L(x, 128, x, 252, 'on', 'marker-end="url(#jn-ar)"') + `<circle cx="${x + 18}" cy="190" r="12" style="fill:var(--on)"/>` + T(x + 18, 194, n + 1, 'jn-m'); });
            const n = ['B', 'I', 'D'].filter(k => st.flushed[k]).length;
            s += T(345, 372, !st.ram ? 'press append' : n === 3 ? 'all three on disk: consistent again' : n ? `${n} of 3 written: if the power fails NOW, the disk is half-updated` : 'three dirty blocks waiting in RAM', 'jn-b', 'middle', n && n < 3 ? 'style="fill:var(--bad)"' : '');
            api.svg(SVG(690, 386, s));
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="app">write() 4 KB (append)</button><button class="sbtn" data-a="flush">Flush to disk</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return; T1.forEach(clearTimeout); T1 = [];
            if (a === 'app' || a === 'reset') { st.ram = a === 'app'; st.flushed = { B: 0, I: 0, D: 0 }; st.order = []; }
            if (a === 'flush') {
              if (!st.ram) return api.toast('Append something first');
              st.flushed = { B: 0, I: 0, D: 0 }; st.order = [];
              const ord = ['B', 'I', 'D'].sort(() => Math.random() - .5);
              ord.forEach((k, i) => T1.push(setTimeout(() => { st.flushed[k] = 1; st.order.push(k); draw(); api.refresh(); }, 600 * (i + 1))));
            }
            draw(); api.refresh();
          });
          api.onLeave(() => T1.forEach(clearTimeout));
          draw();
        },
        code: st => ({ title: 'One innocent line', lines: [K('int') + ' fd = open(' + S('"log.txt"') + ', O_WRONLY | O_APPEND);', 'write(fd, buf, ' + N('4096') + ');   ' + C('// dirties 3 blocks'), '', C('// kernel, later (any order):'), C('//   write data bitmap'), C('//   write inode 12'), C('//   write data block 5')], hl: st.order.length ? st.order.map(k => 4 + 'BID'.indexOf(k)) : st.ram ? [1] : [0] }),
        panel: st => ({ title: 'Disk writes', rows: ['B', 'I', 'D'].map(k => ({ k: BLK[k][0], v: st.flushed[k] ? 'on disk' : st.ram ? 'dirty in RAM' : 'old', hl: !!st.flushed[k] })), foot: 'Flush order here is random, like a real disk with a write cache.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Pull the plug', tag: 'Play',
        body: `<p>Now crash the machine part-way. Toggle which of the three writes made it to disk before the power died and read the verdict.</p>
               <p>Of the 8 possibilities, only 3 leave the file system <b>consistent</b>: nothing written, only the data block (the append is lost), or all three. Only the last one keeps the new data.</p>`,
        note: ['The crash-consistency problem', 'The disk promises that a single sector write is atomic. It promises nothing about <b>several</b> writes. The file system must make multi-block updates look atomic itself.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const v = VERDICT[key(st.w)];
            let s = T(345, 30, 'which writes reached the disk before ⚡?  (click to toggle)', 'jn-s');
            ['B', 'I', 'D'].forEach((k, i) => {
              const x = 40 + i * 210, on = st.w[k];
              s += `<g data-id="${k}">` + R(x, 46, 190, 110, on ? 'acc' : 'alt', 12) + T(x + 95, 74, BLK[k][0], 'jn-b') + T(x + 95, 100, BLK[k][on ? 2 : 1], on ? 'jn-m' : 'jn-s');
              s += R(x + 60, 116, 70, 28, on ? 'full' : '', 14) + `<circle cx="${on ? x + 116 : x + 74}" cy="130" r="10" style="fill:${on ? '#fff' : 'var(--ink3)'}"/>` + T(on ? x + 82 : x + 106, 134, on ? 'yes' : 'no', on ? 'jn-w' : 'jn-s') + `</g>`;
            });
            // pointer diagram
            const I = st.w.I, B = st.w.B, D = st.w.D;
            s += R(40, 186, 610, 110, '', 12);
            s += R(70, 210, 130, 60, I ? 'acc' : 'alt', 8) + T(135, 236, 'inode 12', 'jn-b') + T(135, 256, I ? '→ [4, 5]' : '→ [4]', 'jn-m');
            s += R(280, 210, 130, 60, B ? 'acc' : 'alt', 8) + T(345, 236, 'bitmap bit 5', 'jn-b') + T(345, 256, B ? '1 (used)' : '0 (free)', 'jn-m');
            s += R(490, 210, 130, 60, D ? 'acc' : 'bad', 8) + T(555, 236, 'block 5', 'jn-b') + T(555, 256, D ? 'new text' : 'garbage', 'jn-m');
            if (I) s += `<path d="M 200 228 C 300 190, 420 190, 488 226" class="jn-l ${D ? 'acc' : ''}" ${D ? '' : 'style="stroke:var(--bad);stroke-width:2.5"'} marker-end="url(#jn-ar)"/>`;
            if (B && !I) s += T(345, 288, 'used… by whom?', 'jn-s', 'middle', 'style="fill:var(--bad)"');
            if (I && !B) s += T(345, 288, 'free… but in use!', 'jn-s', 'middle', 'style="fill:var(--bad)"');
            s += R(40, 312, 610, 64, v[0] === 'ok' ? 'ok' : 'bad', 12) + T(60, 336, (v[0] === 'ok' ? '✓ ' : '✗ ') + v[1], 'jn-b', 'start') + T(60, 358, v[2], 'jn-t', 'start', 'style="font-size:11.5px"');
            api.svg(SVG(690, 390, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.w[g.dataset.id] ^= 1; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-r>⚡ Random crash</button>`, 'bottom');
          o.querySelector('[data-r]').onclick = () => { const r = Math.random() * 8 | 0; st.w = { B: r & 1, I: r >> 1 & 1, D: r >> 2 & 1 }; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'All 8 outcomes', lines: ['', 'D', 'I', 'B', 'BI', 'ID', 'BD', 'BID'].map(k => `${(k || '—').padEnd(4, ' ')} ${VERDICT[k][0] === 'ok' ? N('ok ') : '<span class="k">BAD</span>'} ${C(VERDICT[k][1])}`), hl: [['', 'D', 'I', 'B', 'BI', 'ID', 'BD', 'BID'].indexOf(key(st.w))] }),
        panel: st => ({ title: 'After the crash', rows: [{ k: 'Bitmap', v: st.w.B ? 'new' : 'old' }, { k: 'Inode', v: st.w.I ? 'new' : 'old' }, { k: 'Data', v: st.w.D ? 'new' : 'old' }, { k: 'Consistent?', v: VERDICT[key(st.w)][0] === 'ok' ? 'yes' : 'NO', hl: true }] }),
      },
      // 3 ─────────────────────────────
      {
        title: 'fsck: check everything', tag: 'Concept',
        body: `<p>The old fix: let crashes happen, then run <b>fsck</b> at boot. It reads <b>all</b> the metadata, rebuilds what must be true (which blocks are really referenced, link counts) and repairs the bitmaps to match.</p>
               <p>Run e2fsck on our crashed disk, then grow the disk and see why nobody wants to wait for it.</p>`,
        note: ['Limits', 'fsck can make metadata consistent again, but it can\'t know what the user meant: the inode + bitmap case still leaves garbage in the file.'],
        scene(api) {
          const st = api.st; let timer = null;
          const PASSES = [['Pass 1', 'Checking inodes, blocks, and sizes'], ['Pass 2', 'Checking directory structure'], ['Pass 3', 'Checking directory connectivity'], ['Pass 4', 'Checking reference counts'], ['Pass 5', 'Checking group summary information']];
          const SIZES = [['100 GB', 0.1], ['1 TB', 1], ['4 TB', 4], ['16 TB', 16]];
          const draw = () => {
            let s = R(20, 20, 380, 220, 'dark', 12) + T(36, 44, '# e2fsck -f /dev/sdb1', 'jn-w', 'start');
            PASSES.forEach(([p, d], i) => { if (i <= st.fk) s += T(36, 70 + i * 22, `${p}: ${d}`, 'jn-w', 'start', `style="font-size:11px;${i === st.fk && st.fk < 5 ? 'fill:var(--on)' : ''}"`); });
            if (st.fk >= 5) { s += T(36, 190, 'Block bitmap differences: +5', 'jn-w', 'start', 'style="font-size:11px;fill:var(--on)"') + T(36, 210, 'Fix? yes   *** FILE SYSTEM WAS MODIFIED ***', 'jn-w', 'start', 'style="font-size:11px"'); }
            // scanned block grid
            s += T(420, 32, 'every inode + bitmap block is read', 'jn-s', 'start');
            for (let b = 0; b < 64; b++) { const x = 420 + (b % 8) * 30, y = 42 + Math.floor(b / 8) * 24, done = st.fk >= 0 && b < (st.fk + 1) * 13; s += R(x, y, 26, 20, b === 37 && st.fk >= 4 ? 'hot' : done ? 'full' : 'alt', 3); }
            // time vs size
            s += T(20, 272, 'full check time grows with the disk (rough illustration)', 'jn-s', 'start');
            SIZES.forEach(([n, tb], i) => { const y = 284 + i * 24, w = Math.min(520, 30 + tb * 32), me = i === st.disk; s += T(80, y + 15, n, me ? 'jn-b' : 'jn-t', 'end') + R(90, y, w, 18, me ? 'hot' : 'alt', 4) + T(96 + w, y + 14, tb < 1 ? 'minutes' : tb < 4 ? '~an hour' : tb < 16 ? 'hours' : 'many hours', 'jn-s', 'start'); });
            api.svg(SVG(690, 386, s));
          };
          const run = () => { clearInterval(timer); st.fk = -1; timer = setInterval(() => { st.fk++; draw(); api.refresh(); if (st.fk >= 5) { clearInterval(timer); api.toast('Bitmap rebuilt from the inodes'); } }, 650); };
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Run e2fsck</button>` + SIZES.map(([n], i) => `<button class="sbtn ${st.disk === i ? 'pri' : ''}" data-d="${i}">${n}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) run(); if (b.dataset.d) { st.disk = +b.dataset.d; o.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('pri', x === b)); draw(); } });
          api.onLeave(() => clearInterval(timer));
          run();
        },
        code: st => ({ title: 'What fsck rebuilds', lines: [C('# Pass 1: walk every inode'), K('for each') + ' inode:', '    mark its blocks as "really used"', C('# Pass 2-4: directories, links'), K('for each') + ' dir entry: count links per inode', C('# Pass 5: compare with on-disk bitmaps'), K('if') + ' (bitmap != really_used) fix(bitmap);'], hl: st.fk < 0 ? [] : st.fk === 0 ? [1, 2] : st.fk < 4 ? [4] : [6] }),
        panel: st => ({ title: 'e2fsck', rows: [{ k: 'Pass', v: st.fk < 0 ? '–' : Math.min(5, st.fk + 1) + ' / 5', hl: true }, { k: 'Found', v: st.fk >= 5 ? 'bitmap bit 5 wrong' : '…' }, { k: 'Cost', v: 'reads ALL metadata' }], foot: 'Time depends on inodes and hardware; the point is it scales with the <b>disk</b>, not with the tiny update that broke.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Write-ahead journal', tag: 'Play',
        body: `<p><b>Journaling</b> (ext4, XFS, NTFS) writes a note first: "I'm about to change these blocks, here are the new versions". Only once that note is safely <b>committed</b> does it update the real locations (<b>checkpoint</b>).</p>
               <p>Step through ext4's default <b>ordered</b> mode, crash anywhere, then reboot and watch recovery.</p>`,
        note: ['The rule', 'On reboot: a transaction with a commit block gets <b>replayed</b>; one without is <b>ignored</b>. Either way the file system is consistent, and recovery takes seconds instead of a full fsck.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const P = PLANS[st.jm], S = st.rec ? st.rec.S : jnState(st.jm, st.jk), cur = P[st.jk];
            let s = T(30, 28, 'JOURNAL (a reserved area of the disk)', 'jn-s', 'start') + T(470, 28, 'HOME LOCATIONS', 'jn-s', 'start');
            s += R(20, 38, 420, 82, 'alt', 12);
            const jslots = st.jm === 'journal' ? ['TxB', 'I', 'B', 'D', 'TxE'] : ['TxB', 'I', 'B', 'TxE'];
            jslots.forEach((b, i) => { const x = 34 + i * 80, has = S.j.includes(b); s += R(x, 54, 72, 50, has ? (b === 'TxE' ? 'hot' : b === 'TxB' ? 'dark' : 'acc') : 'ghost', 8, has ? 'class="jn-r jn-pop"' : '') + T(x + 36, 84, b === 'TxE' ? 'COMMIT' : b === 'TxB' ? 'TxB 7' : b + "'", has ? (b === 'TxB' ? 'jn-w' : 'jn-m') : 'jn-s'); });
            ['B', 'I', 'D'].forEach((k, i) => { const y = 38 + i * 44, nw = S.home[k]; s += R(460, y, 210, 38, nw ? 'acc' : '', 8) + T(472, y + 24, BLK[k][0], 'jn-t', 'start') + T(660, y + 24, nw ? 'NEW' : 'old', nw ? 'jn-m' : 'jn-s', 'end'); });
            // timeline of steps
            P.forEach(([w, b, d], i) => { const y = 186 + i * 22, done = i < st.jk; s += T(40, y, `${i + 1}.`, 'jn-s', 'end') + T(48, y, d, done ? 'jn-m' : i === st.jk && !st.crash ? 'jn-b' : 'jn-s', 'start', done ? 'style="font-size:11px"' : 'style="font-size:11px"'); if (i === st.jk && !st.crash && !st.rec) s += `<path d="M 16 ${y - 4} l 8 0" class="jn-l on"/>`; if (i === st.jk && st.crash) s += T(22, y + 1, '⚡', 'jn-b', 'middle', 'style="fill:var(--bad)"'); });
            if (st.jk >= P.length && !st.rec) s += T(48, 186 + P.length * 22, '✓ done', 'jn-b', 'start', 'style="fill:#3fa34d"');
            // recovery panel
            if (st.rec) {
              const ok = st.rec.ok;
              s += R(400, 170, 270, 180, ok ? 'ok' : 'bad', 12) + T(414, 194, 'REBOOT → journal recovery', 'jn-b', 'start');
              st.rec.lines.forEach((l, i) => s += T(414, 220 + i * 20, l, 'jn-t', 'start', 'style="font-size:11.5px"'));
            } else if (st.crash) s += R(400, 170, 270, 100, 'bad', 12) + T(535, 210, '⚡ power lost', 'jn-h') + T(535, 236, 'press Reboot to recover', 'jn-s');
            api.svg(SVG(690, 380, s));
          };
          const recover = () => {
            const S = jnState(st.jm, st.jk), committed = S.j.includes('TxE'), lines = [];
            lines.push(`scan journal: TxB ${S.j.includes('TxB') ? 'found' : 'none'}, commit ${committed ? 'FOUND' : 'missing'}`);
            if (committed) { S.j.filter(b => 'BID'.includes(b)).forEach(b => { S.home[b] = 1; }); lines.push('→ replay logged blocks to home', '→ new state, consistent'); }
            else if (S.j.length) { lines.push('→ incomplete: discard it'); lines.push('→ old state, consistent'); }
            else lines.push('→ nothing to do');
            const bad = S.home.I && !S.home.D; if (bad) lines.push('⚠ inode points at unwritten data!', '(writeback mode allows this)');
            if (!bad && committed && st.jm === 'ordered') lines.push('data was written before commit ✓');
            S.j = []; st.rec = { S, ok: !bad, lines };
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="next">Next ▶</button><button class="sbtn" data-a="crash">⚡ Crash</button><button class="sbtn" data-a="boot">Reboot</button><button class="sbtn" data-a="reset">Reset</button><button class="sbtn" data-m="1">data=${st.jm}</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (b.dataset.m) { const M = ['ordered', 'journal', 'writeback']; st.jm = M[(M.indexOf(st.jm) + 1) % 3]; st.jk = 0; st.crash = false; st.rec = null; b.textContent = 'data=' + st.jm; }
            if (a === 'next') { if (st.crash || st.rec) return api.toast('Reboot or reset first'); if (st.jk < PLANS[st.jm].length) st.jk++; }
            if (a === 'crash') { if (st.rec) return; st.crash = true; }
            if (a === 'boot') { if (!st.crash) return api.toast('Crash it first ⚡'); recover(); api.toast(st.rec.ok ? 'Recovered in milliseconds: consistent' : 'Metadata consistent, data is garbage'); }
            if (a === 'reset') { st.jk = 0; st.crash = false; st.rec = null; }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => ({ title: 'mount -o data=' + st.jm, lines: [C('# /etc/fstab'), `/dev/sda2  /  ext4  defaults,data=${st.jm}  0 1`, '', C('# ext4 data modes'), (st.jm === 'ordered' ? '▶ ' : '  ') + 'ordered   ' + C('# default: data before commit'), (st.jm === 'journal' ? '▶ ' : '  ') + 'journal   ' + C('# data logged too (2x writes)'), (st.jm === 'writeback' ? '▶ ' : '  ') + 'writeback ' + C('# metadata only, fastest'), '', '$ dmesg | grep EXT4', 'EXT4-fs (sda2): recovery complete'], hl: [{ ordered: 4, journal: 5, writeback: 6 }[st.jm]].concat(st.rec ? [9] : []) }),
        panel: st => { const S = st.rec ? st.rec.S : jnState(st.jm, st.jk); return { title: 'Transaction 7', rows: [{ k: 'Step', v: Math.min(st.jk + 1, PLANS[st.jm].length) + ' / ' + PLANS[st.jm].length }, { k: 'Committed?', v: S.j.includes('TxE') || st.jk > PLANS[st.jm].findIndex(p => p[1] === 'TxE') ? 'yes' : 'no', hl: true }, { k: 'Journal blocks', v: S.j.length }, { k: 'Home updated', v: ['B', 'I', 'D'].filter(k => S.home[k]).join(' ') || '–' }], foot: 'The ext4 journal is managed by <b>jbd2</b>; you can see its kernel thread as <code>jbd2/sda2-8</code>.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Deep dive: copy-on-write', tag: 'Deep dive',
        body: `<p><b>btrfs</b> and <b>ZFS</b> never overwrite live data. To change a leaf they write a <b>new copy</b>, then new copies of every parent up to the root, and finally flip <b>one pointer</b> in the superblock. That flip is atomic.</p>
               <p>Edit a leaf, crash at any point, and take snapshots for free.</p>`,
        note: ['Snapshots', 'Keeping the old root costs nothing: the old and new trees share every unchanged block. That\'s why <code>btrfs subvolume snapshot</code> and <code>zfs snapshot</code> are instant.'],
        scene(api) {
          const st = api.st, c = st.cow;
          const POS = { root: [345, 90], A: [195, 190], B: [495, 190], l1: [120, 290], l2: [270, 290], l3: [420, 290], l4: [570, 290] };
          const KIDS = { root: ['A', 'B'], A: ['l1', 'l2'], B: ['l3', 'l4'] };
          const STEPS = ['write new leaf 3\'', 'write new node B\'', 'write new root R\'', 'flip superblock → R\''];
          const draw = () => {
            let s = '';
            const newOnes = ['l3', 'B', 'root'].slice(0, Math.min(3, c.step));
            // old tree
            const node = (id, label, x, y, cls, dx = 0) => R(x - 34 + dx, y - 20, 68, 40, cls, 8) + T(x + dx, y + 5, label, cls === 'full' || cls === 'dark' ? 'jn-w' : 'jn-m');
            Object.entries(KIDS).forEach(([p, ks]) => ks.forEach(k => { s += L(POS[p][0], POS[p][1] + 20, POS[k][0], POS[k][1] - 20, 'thin', 'style="stroke:var(--ink3)"'); }));
            Object.entries(POS).forEach(([id, [x, y]]) => { const lab = { root: 'R', A: 'A', B: 'B', l1: '1', l2: '2', l3: '3', l4: '4' }[id]; s += node(id, lab, x, y, c.sb === 'R' ? 'acc' : 'alt'); });
            // new copies
            const NP = { l3: [420, 350], B: [570, 236], root: [500, 50] };
            if (newOnes.includes('l3')) s += node('l3n', "3'", NP.l3[0], NP.l3[1], 'hot');
            if (newOnes.includes('B')) { s += L(NP.B[0], NP.B[1] + 20, NP.l3[0] + 10, NP.l3[1] - 20, 'on') + L(NP.B[0], NP.B[1] + 20, POS.l4[0], POS.l4[1] - 20, 'on'); s += node('Bn', "B'", NP.B[0], NP.B[1], 'hot'); }
            if (newOnes.includes('root')) { s += L(NP.root[0], NP.root[1] + 20, POS.A[0] + 20, POS.A[1] - 20, 'on') + L(NP.root[0], NP.root[1] + 20, NP.B[0], NP.B[1] - 20, 'on'); s += node('Rn', "R'", NP.root[0], NP.root[1], c.sb === "R'" ? 'full' : 'hot'); }
            // superblock
            s += R(30, 26, 120, 50, 'dark', 10) + T(90, 46, 'superblock', 'jn-w') + T(90, 64, '→ ' + c.sb, 'jn-w');
            const tgt = c.sb === 'R' ? POS.root : NP.root;
            s += `<path d="M 150 51 C 220 51, ${tgt[0] - 80} ${tgt[1]}, ${tgt[0] - 36} ${tgt[1]}" class="jn-l acc" marker-end="url(#jn-ara)"/>`;
            c.snaps.forEach((sn, i) => { s += R(30, 90 + i * 34, 120, 28, 'acc', 8) + T(90, 109 + i * 34, `snapshot → ${sn}`, 'jn-m'); });
            s += T(345, 392, c.crashed ? `⚡ crashed after step ${c.step}: superblock still → ${c.sb}, tree intact` : c.step < 4 ? `next: ${STEPS[c.step]}` : 'done: the old tree R is now free (unless a snapshot keeps it)', 'jn-b', 'middle', c.crashed ? 'style="fill:var(--bad)"' : '');
            api.svg(SVG(690, 404, s));
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="next">Next ▶</button><button class="sbtn" data-a="crash">⚡ Crash + reboot</button><button class="sbtn" data-a="snap">📸 Snapshot</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'next') { if (c.crashed) return api.toast('Reset to try again'); if (c.step < 4) c.step++; if (c.step === 4) { c.sb = "R'"; api.toast('One atomic pointer write: the new tree is live'); } }
            if (a === 'crash') { c.crashed = true; api.toast(c.sb === 'R' ? 'Reboot: superblock → R, the old tree. Half-written copies are just free space.' : 'Reboot: superblock → R\', the new tree'); }
            if (a === 'snap') { if (!c.snaps.includes(c.sb)) c.snaps.push(c.sb); api.toast('Snapshot of ' + c.sb + ': 0 bytes copied'); }
            if (a === 'reset') Object.assign(c, TREE0());
            draw(); api.refresh();
          });
          draw();
        },
        code: st => ({ title: 'CoW update', lines: [C('// never overwrite a live block'), 'leaf\'  = copy(leaf);  modify(leaf\');', 'node\'  = copy(parent); node\'.ptr = leaf\';', 'root\'  = copy(root);   root\'.ptr = node\';', 'flush();                 ' + C('// all new blocks durable'), 'super.root = root\';      ' + C('// ONE atomic write'), '', '$ btrfs subvolume snapshot / /snap1'], hl: [st.cow.step === 0 ? 0 : st.cow.step].concat(st.cow.snaps.length ? [7] : []) }),
        panel: st => ({ title: 'Copy-on-write', rows: [{ k: 'Superblock →', v: st.cow.sb, hl: true }, { k: 'New blocks written', v: Math.min(3, st.cow.step) }, { k: 'Blocks overwritten', v: 0 }, { k: 'Snapshots', v: st.cow.snaps.length }], foot: 'Cost of CoW: data gets fragmented, and small writes cascade up the tree. Both FSes batch many changes per commit.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'fsync, and why databases care', tag: 'Concept',
        body: `<p><code>write()</code> returns as soon as the bytes are in the page cache. Linux writes dirty pages out <b>later</b> (by default once they're ~30 s old). If the power fails first, they're gone.</p>
               <p><code>fsync(fd)</code> blocks until the file's data <b>and</b> the drive's cache are on stable storage. Write some records, then pull the plug.</p>`,
        note: ['Real story', 'In 2018 PostgreSQL developers found that after a failed fsync, Linux could drop the dirty pages and a retried fsync would "succeed" ("fsyncgate"). Postgres now treats an fsync failure as fatal (PANIC) and recovers from its WAL.'],
        scene(api) {
          const st = api.st, F = st.fs; let timer = null;
          const draw = () => {
            let s = T(30, 28, `simulated clock: ${F.t.toFixed(0)} s   (writeback flushes pages older than 30 s)`, 'jn-s', 'start');
            s += R(20, 40, 650, 130, 'alt', 12) + T(34, 60, 'RAM · page cache (dirty)', 'jn-s', 'start');
            s += R(20, 210, 650, 130, 'dark', 12) + T(34, 230, 'DISK (durable)', 'jn-w', 'start');
            F.recs.forEach((r, i) => {
              const x = 34 + (i % 10) * 63, onDisk = r.st === 'disk', lost = r.st === 'lost', y = onDisk ? 244 + Math.floor(i / 10) * 44 : 72 + Math.floor(i / 10) * 44;
              if (lost) s += R(x, 72 + Math.floor(i / 10) * 44, 56, 36, 'bad', 7, 'style="stroke-dasharray:4 3"') + T(x + 28, 95 + Math.floor(i / 10) * 44, 'lost', 'jn-s', 'middle', 'style="fill:var(--bad)"');
              else { s += R(x, y, 56, 36, onDisk ? 'full' : 'on', 7) + T(x + 28, y + 16, '#' + r.id, onDisk ? 'jn-w' : 'jn-m') + T(x + 28, y + 30, onDisk ? '✓' : Math.max(0, 30 - (F.t - r.t)).toFixed(0) + 's', onDisk ? 'jn-w' : 'jn-s', 'middle', 'style="font-size:10px"'); }
            });
            s += T(345, 196, '↓ writeback (kworker) or fsync()', 'jn-s');
            s += T(345, 370, `fsync calls: ${F.fsyncs}   ·   records lost to crashes: ${F.lost}`, 'jn-b');
            api.svg(SVG(690, 384, s));
          };
          const tick = () => { F.t += 0.5; let ch = false; F.recs.forEach(r => { if (r.st === 'dirty' && F.t - r.t >= 30) { r.st = 'disk'; ch = true; } }); draw(); if (ch) api.refresh(); };
          timer = setInterval(tick, 100);
          const o = api.overlay(`<button class="sbtn" data-a="w">write() a record</button><button class="sbtn pri" data-a="f">fsync()</button><button class="sbtn" data-a="p">⚡ Power cut</button><button class="sbtn" data-a="r">Clear</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'w') { if (F.recs.length >= 20) F.recs = F.recs.filter(r => r.st === 'dirty'); F.recs.push({ id: F.recs.length ? Math.max(...F.recs.map(r => r.id)) + 1 : 1, t: F.t, st: 'dirty' }); }
            if (a === 'f') { const n = F.recs.filter(r => r.st === 'dirty').length; F.recs.forEach(r => { if (r.st === 'dirty') r.st = 'disk'; }); F.fsyncs++; api.toast(n ? `fsync: ${n} record${n > 1 ? 's' : ''} made durable (blocked a few ms)` : 'fsync: nothing dirty'); }
            if (a === 'p') { const n = F.recs.filter(r => r.st === 'dirty').length; F.recs.forEach(r => { if (r.st === 'dirty') r.st = 'lost'; }); F.lost += n; api.toast(n ? `⚡ ${n} acknowledged write${n > 1 ? 's' : ''} vanished` : '⚡ Nothing lost: everything was durable'); }
            if (a === 'r') { F.recs = []; F.lost = 0; F.fsyncs = 0; }
            draw(); api.refresh();
          });
          if (!F.recs.length) { F.recs = [{ id: 1, t: -20, st: 'dirty' }, { id: 2, t: -5, st: 'dirty' }, { id: 3, t: 0, st: 'dirty' }]; }
          api.onLeave(() => clearInterval(timer));
          draw();
        },
        code: () => ({ title: 'How a database commits', lines: [C('// 1. append the change to the write-ahead log'), 'write(wal_fd, rec, len);', C('// 2. make it durable BEFORE saying "OK"'), K('if') + ' (fsync(wal_fd) != ' + N('0') + ') abort();', 'reply(client, ' + S('"COMMIT OK"') + ');', '', C('// atomic file replace, the safe way'), 'write(tmp_fd, data, n); fsync(tmp_fd);', 'rename(' + S('"cfg.tmp"') + ', ' + S('"cfg"') + ');', 'fsync(dir_fd);   ' + C('// persist the rename')], hl: [3] }),
        panel: st => { const F = st.fs, c = k => F.recs.filter(r => r.st === k).length; return { title: 'Records', rows: [{ k: 'Dirty (RAM only)', v: c('dirty'), hl: c('dirty') > 0 }, { k: 'Durable', v: c('disk') }, { k: 'Lost', v: F.lost }], foot: 'Defaults: <code>vm.dirty_expire_centisecs = 3000</code> (30 s), flusher wakes every 5 s. An fsync costs ~a millisecond or more on SSDs, ~10 ms on spinning disks.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Crashes split multi-block updates; fsck repairs by scanning everything; journals and copy-on-write make updates atomic; fsync makes them durable. Click the timeline to recall each fix. Next unit: how processes <b>talk to each other</b>.</p>`,
        quiz: [
          { q: 'Only the inode write reached disk before a crash. What\'s wrong?', o: ['Nothing', 'A space leak', 'Inode points to garbage, and the bitmap says that block is free', 'The file is deleted'], a: 2, why: 'The inode references block 5, which was never written and is still marked free.' },
          { q: 'During journal recovery, a transaction has TxB and logged blocks but no commit block. The kernel…', o: ['Replays it', 'Discards it', 'Runs a full fsck', 'Asks the user'], a: 1, why: 'No commit means it may be incomplete, so it is skipped. The old state is still consistent.' },
          { q: 'write() returned success. Is the data safe from a power cut?', o: ['Yes, always', 'Only after fsync() (or writeback) completes', 'Only on SSDs', 'Only if the file is small'], a: 1, why: 'write() just copies into the page cache. fsync() forces it (and the drive cache) to stable storage.' },
        ],
        scene(api) {
          const st = api.st; st.qk = st.qk ?? -1;
          const ERA = [['1970s', 'fsck', 'scan everything after a crash'], ['2001', 'ext3', 'journaling comes to Linux'], ['2008', 'ext4', 'extents + journal checksums'], ['2009', 'btrfs', 'copy-on-write in mainline'], ['now', 'fsync', 'apps must ask for durability']];
          const draw = () => {
            Iso.reset(32); let s = Iso.box(-0.5, -0.5, -0.4, 16, 3, 0.4, { cls: 'board' });
            ERA.forEach(([y, n], i) => s += Iso.box(i * 3.1, 0.3, 0, 2.4, 2, 0.6 + i * 0.3, { cls: 'click' + (st.qk === i ? ' on' : ''), id: i, extra: Iso.textL(i * 3.1 + 1.2, 2.3, (0.6 + i * 0.3) / 2, n, '', 12) }));
            if (st.qk >= 0) { const [y, n, d] = ERA[st.qk]; s += Iso.pill(st.qk * 3.1 + 1.2, 1.3, 0.6 + st.qk * 0.3, `${y}: ${d}`, 'acc', 80); }
            else s += Iso.pill(7.5, 1.3, 1.5, 'click a block', 'soft blink', 60);
            api.svg(Iso.svg(s, 40, 600, 360));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.qk = +g.dataset.id; draw(); } });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Crash consistency', sub: 'multi-block updates', v: '3 writes' }, { k: 'fsck', sub: 'scan + repair', v: 'slow' }, { k: 'Journal', sub: 'log, commit, checkpoint', v: 'ext4' }, { k: 'Copy-on-write', sub: 'flip one pointer', v: 'btrfs/ZFS' }, { k: 'fsync', sub: 'durability on demand', v: 'WAL' }] }),
      },
    ],
  });
})();
