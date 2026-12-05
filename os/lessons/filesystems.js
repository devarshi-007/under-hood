// OS course · File Systems
(() => {
  if (!document.getElementById('fs-css')) {
    const css = document.createElement('style'); css.id = 'fs-css';
    css.textContent = `svg .fs-t{fill:var(--ink);font:600 12px var(--sans)} svg .fs-b{fill:var(--ink);font:800 14px var(--sans)}
      svg .fs-s{fill:var(--ink2);font:600 11px var(--mono)} svg .fs-m{fill:var(--ink);font:700 12px var(--mono)} svg .fs-w{fill:#fff;font:700 12px var(--mono)} svg .fs-wb{fill:#fff;font:800 14px var(--sans)}
      svg .fs-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .fs-r.alt{fill:var(--panel2)} svg .fs-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .fs-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:3} svg .fs-r.full{fill:var(--accent);stroke:var(--accent)} svg .fs-r.hot{fill:var(--on);stroke:var(--on)}
      svg .fs-r.bad{fill:color-mix(in srgb,var(--bad) 20%,var(--panel));stroke:var(--bad);stroke-width:2} svg .fs-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .fs-r.grey{fill:var(--ink3);stroke:var(--ink3)}
      svg .fs-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .fs-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:fs-flow .5s linear infinite}
      svg .fs-l.acc{stroke:var(--accent);stroke-width:2.5} svg .fs-l.bad{stroke:var(--bad);stroke-dasharray:5 4} svg .fs-l.thin{stroke-width:1;stroke:var(--line)}
      svg [data-id]{cursor:pointer} @keyframes fs-flow{to{stroke-dashoffset:-14}}
      svg .fs-pulse{animation:fs-pulse .6s ease-out} @keyframes fs-pulse{from{opacity:.2}}`;
    document.head.appendChild(css);
  }
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
    <marker id="fs-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
    <marker id="fs-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker></defs>${s}</svg>`;
  const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="fs-r ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
  const T = (x, y, s, c = 'fs-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
  const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="fs-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const K = s => `<span class="k">${s}</span>`, C = s => `<span class="c">${s}</span>`, N = s => `<span class="n">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const HUES = ['#16867d', '#e0892b', '#5b6ee1', '#c2417a', '#3fa34d', '#8a5cd6', '#c9a227', '#2b9fd6'];

  // ---------- step 1: blocks ----------
  const BS = 8, USED0 = [1, 2, 5, 9, 10, 11, 14, 17, 22, 23, 26, 30, 33, 38, 41, 44];
  const chunk = s => { const a = []; for (let i = 0; i < Math.max(1, s.length); i += BS) a.push(s.slice(i, i + BS)); return a; };
  const alloc = n => { const out = []; for (let b = 0; b < 48 && out.length < n; b++) if (!USED0.includes(b)) out.push(b); return out; };

  // ---------- step 2: a tiny ext-style FS ----------
  const NI = 8, ND = 16;
  const fresh = () => ({ ib: [1, 0, 0, 0, 0, 0, 0, 0], db: [1].concat(Array(ND - 1).fill(0)), ino: [{ t: 'd', size: 2, blocks: [0], links: 2 }].concat(Array(NI - 1).fill(null)),
    data: [{ dir: [['.', 2], ['..', 2]] }].concat(Array(ND - 1).fill(null)), log: [], touch: [], k: -1, n: 0, last: null, writes: 0 });
  const NAMES = ['notes.txt', 'todo.md', 'a.c', 'b.c', 'song.mp3', 'x.py'], DNAMES = ['docs', 'src', 'pics'];
  function fsOp(F, op) {
    const tch = [], root = F.data[0].dir;
    const W = (kind, idx, msg) => tch.push({ kind, idx, msg });
    if (op === 'touch' || op === 'mkdir') {
      const i = F.ib.indexOf(0); if (i < 0) return 'No free inodes left!';
      const isDir = op === 'mkdir'; let d = -1;
      if (isDir) { d = F.db.indexOf(0); if (d < 0) return 'No free data blocks!'; }
      const name = isDir ? DNAMES[F.n % 3] + (F.n >= 3 ? F.n : '') : NAMES[F.n % 6] + (F.n >= 6 ? F.n : ''); F.n++;
      F.ib[i] = 1; W('ib', i, `inode bitmap: mark inode ${i + 2} used`);
      F.ino[i] = { t: isDir ? 'd' : 'f', size: isDir ? 2 : 0, blocks: isDir ? [d] : [], links: isDir ? 2 : 1, name }; W('ino', i, `inode ${i + 2}: type ${isDir ? 'dir' : 'file'}, size 0, links ${isDir ? 2 : 1}`);
      if (isDir) { F.db[d] = 1; W('db', d, `data bitmap: mark block ${d} used`); F.data[d] = { dir: [['.', i + 2], ['..', 2]] }; W('data', d, `block ${d}: new dir with "." and ".."`); }
      root.push([name, i + 2]); W('data', 0, `block 0 (/): add entry "${name}" → ${i + 2}`);
      F.ino[0].size = root.length; if (isDir) F.ino[0].links++; W('ino', 0, `inode 2 (/): size, mtime${isDir ? ', links++' : ''}`);
      F.last = i;
    } else if (op === 'append') {
      const i = F.last; if (i == null || !F.ino[i] || F.ino[i].t !== 'f') return 'Create a file first';
      const d = F.db.indexOf(0); if (d < 0) return 'Disk full!';
      F.db[d] = 1; W('db', d, `data bitmap: mark block ${d} used`);
      F.data[d] = { txt: 'hello ' + (F.ino[i].blocks.length + 1) }; W('data', d, `block ${d}: write the new bytes`);
      F.ino[i].blocks.push(d); F.ino[i].size += 4096; W('ino', i, `inode ${i + 2}: add pointer → ${d}, size += 4 KB`);
    } else if (op === 'rm') {
      const i = F.last; if (i == null || !F.ino[i]) return 'Nothing to delete';
      const ent = root.findIndex(e => e[1] === i + 2); const nm = root[ent][0]; root.splice(ent, 1); W('data', 0, `block 0 (/): remove entry "${nm}"`);
      const isDir = F.ino[i].t === 'd';
      F.ino[i].blocks.forEach(b => { F.db[b] = 0; F.data[b] = null; W('db', b, `data bitmap: free block ${b}`); });
      F.ino[i] = null; F.ib[i] = 0; W('ino', i, `inode ${i + 2}: links → 0, cleared`); W('ib', i, `inode bitmap: free inode ${i + 2}`);
      F.ino[0].size = root.length; if (isDir) F.ino[0].links--;
      const others = F.ino.map((x, k) => x && k > 0 ? k : -1).filter(k => k > 0); F.last = others.length ? others[others.length - 1] : null;
    }
    F.touch = tch; F.k = -1; F.log = tch.map(t => t.msg); F.writes += tch.length;
    return null;
  }

  // ---------- step 3: path walk ----------
  const TREE = {
    2: { name: '/', dir: [['.', 2], ['..', 2], ['etc', 3], ['home', 12], ['tmp', 9]], blk: 120 },
    3: { name: 'etc', dir: [['.', 3], ['..', 2], ['hostname', 77], ['passwd', 78]], blk: 133 },
    12: { name: 'home', dir: [['.', 12], ['..', 2], ['ada', 31], ['bob', 33]], blk: 204 },
    31: { name: 'ada', dir: [['.', 31], ['..', 12], ['notes.txt', 47], ['photo.jpg', 48]], blk: 517 },
    47: { name: 'notes.txt', file: 'Buy milk. Learn inodes.', blk: 812 },
    77: { name: 'hostname', file: 'mybox', blk: 901 },
  };
  const PATHS = ['/home/ada/notes.txt', '/etc/hostname', '/home/ada/nope.txt'];
  function walkPlan(path) {
    const parts = path.split('/').filter(Boolean), steps = []; let ino = 2, pre = '';
    for (const p of parts) {
      const d = TREE[ino]; const hit = d.dir.find(e => e[0] === p);
      steps.push({ ino, find: p, hit: hit ? hit[1] : null, key: pre + '/' + p });
      if (!hit) return { steps, err: 'ENOENT' };
      ino = hit[1]; pre += '/' + p;
    }
    steps.push({ ino, file: true, key: path + '#data' });
    return { steps };
  }

  // ---------- step 5: VFS ----------
  const MNT = [
    { p: '/home/ada/notes.txt', fs: 'ext4', dev: '/dev/nvme0n1p2', mp: '/', fn: 'ext4_file_read_iter', back: 'page cache → block layer → NVMe', out: 'Buy milk. Learn inodes.' },
    { p: '/tmp/build.log', fs: 'tmpfs', dev: 'tmpfs', mp: '/tmp', fn: 'shmem_file_read_iter', back: 'pages in RAM only (gone at reboot)', out: 'make: Nothing to be done.' },
    { p: '/proc/uptime', fs: 'proc', dev: 'proc', mp: '/proc', fn: 'seq_read_iter', back: 'text generated by the kernel, now', out: () => `${(performance.now() / 1000 + 35211).toFixed(2)} 140022.17` },
    { p: '/mnt/nas/report.pdf', fs: 'nfs4', dev: 'nas:/export', mp: '/mnt/nas', fn: 'nfs_file_read', back: 'RPC over TCP to another machine', out: '%PDF-1.7 …' },
    { p: '/boot/efi/EFI/BOOT/BOOTX64.EFI', fs: 'vfat', dev: '/dev/nvme0n1p1', mp: '/boot/efi', fn: 'generic_file_read_iter', back: 'page cache → block layer → NVMe', out: 'MZ… (a PE executable)' },
  ];

  // ---------- step 6: pointers vs extents ----------
  const KB = 1024, SIZES = [1 * KB, 16 * KB, 48 * KB, 200 * KB, 4 * KB * KB, 100 * KB * KB, 1 * KB ** 3, 10 * KB ** 3, 100 * KB ** 3, 1 * KB ** 4, 4 * KB ** 4 - 4 * KB ** 3];
  const fmtB = b => b >= KB ** 4 ? (b / KB ** 4).toFixed(b % KB ** 4 ? 1 : 0) + ' TiB' : b >= KB ** 3 ? (b / KB ** 3) + ' GiB' : b >= KB * KB ? (b / KB / KB) + ' MiB' : (b / KB) + ' KiB';
  function ptrPlan(bytes) {
    const n = Math.ceil(bytes / 4096); let r = n; const P = 1024;
    const dir = Math.min(r, 12); r -= dir;
    const s1 = Math.min(Math.max(r, 0), P); r -= s1;
    const s2 = Math.min(Math.max(r, 0), P * P); r -= s2;
    const s3 = Math.max(r, 0);
    const meta = (s1 ? 1 : 0) + (s2 ? 1 + Math.ceil(s2 / P) : 0) + (s3 ? 1 + Math.ceil(s3 / P / P) + Math.ceil(s3 / P) : 0);
    return { n, dir, s1, s2, s3, meta, depth: s3 ? 3 : s2 ? 2 : s1 ? 1 : 0 };
  }
  function extPlan(n, frag) {
    const run = frag ? 16 : 32768, ext = Math.ceil(n / run);
    if (ext <= 4) return { ext, meta: 0, depth: 0 };
    let leaves = Math.ceil(ext / 340), meta = leaves, depth = 1, lvl = leaves;
    while (lvl > 4) { lvl = Math.ceil(lvl / 340); meta += lvl; depth++; }
    return { ext, meta, depth };
  }
  const big = n => n >= 1e9 ? (n / 1e9).toFixed(1) + ' B' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' M' : n >= 1e4 ? (n / 1e3).toFixed(0) + ' K' : String(n);

  Course.register({
    id: 'filesystems',
    state: () => ({ txt: 'Dear diary, today I learned that files are just numbered blocks.', F: fresh(), path: PATHS[0], wk: -1, dc: new Set(), reads: 0,
      ln: { hard: false, soft: false, orig: 1, recreated: false }, mnt: 0, vfsOut: '', sz: 4, frag: false }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Files are an illusion', tag: 'Concept',
        body: `<p>A disk is just a long row of numbered <b>blocks</b> (usually 4 KB each). A <b>file</b> is the file system's promise: "here's a named sequence of bytes" even though the bytes are chopped up and scattered.</p>
               <p>Type into the file and watch where its blocks land on disk. (Our blocks hold 8 characters.)</p>`,
        note: ['Recap', 'A <b>directory</b> is also just a file: its contents are a list of names. Everything else in this lesson builds on blocks + metadata.'],
        scene(api) {
          const st = api.st; let input;
          const draw = () => {
            const ch = chunk(st.txt), bl = alloc(ch.length);
            let s = T(30, 28, 'notes.txt  ·  what you see: one smooth stream of bytes', 'fs-s', 'start');
            const cw = Math.min(80, 630 / Math.max(ch.length, 1));
            ch.forEach((c, i) => { const x = 30 + i * cw; s += `<rect x="${x}" y="40" width="${cw - 3}" height="34" rx="5" style="fill:${HUES[i % 8]}"/>` + (cw > 46 ? T(x + cw / 2 - 1.5, 62, esc(c.replace(/ /g, '·')), 'fs-w', 'middle', 'style="font-size:10px"') : T(x + cw / 2 - 1.5, 62, i, 'fs-w')); });
            s += T(30, 108, 'the disk  ·  what is really there: 48 numbered blocks, some used by other files', 'fs-s', 'start');
            for (let b = 0; b < 48; b++) {
              const x = 30 + (b % 12) * 53, y = 118 + Math.floor(b / 12) * 62, k = bl.indexOf(b), used = USED0.includes(b);
              s += k >= 0 ? `<rect x="${x}" y="${y}" width="48" height="56" rx="7" class="fs-pulse" style="fill:${HUES[k % 8]}"/>` : R(x, y, 48, 56, used ? 'grey' : 'alt', 7);
              s += T(x + 24, y + 16, b, k >= 0 || used ? 'fs-w' : 'fs-s');
              if (k >= 0) s += T(x + 24, y + 36, esc(ch[k].slice(0, 4).replace(/ /g, '·')), 'fs-w', 'middle', 'style="font-size:10px"') + T(x + 24, y + 49, esc(ch[k].slice(4).replace(/ /g, '·')), 'fs-w', 'middle', 'style="font-size:10px"');
              else if (used) s += T(x + 24, y + 40, 'other', 'fs-w', 'middle', 'style="font-size:10px;opacity:.8"');
            }
            api.svg(SVG(690, 380, s));
          };
          const o = api.overlay(`<input class="sinput" id="fs-in" maxlength="200" style="width:430px;font-size:14px" value="${esc(st.txt)}"><button class="sbtn" data-x>Clear</button>`, 'bottom');
          input = o.querySelector('#fs-in');
          input.oninput = () => { st.txt = input.value; draw(); api.refresh(); };
          o.querySelector('[data-x]').onclick = () => { st.txt = ''; input.value = ''; input.focus(); draw(); api.refresh(); };
          draw();
        },
        code: st => { const ch = chunk(st.txt), bl = alloc(ch.length); return { title: 'Ask the real FS', lines: ['$ stat notes.txt', `  Size: ${N(st.txt.length)}   Blocks: ${N(ch.length)}   IO Block: 8`, '', '$ filefrag -v notes.txt  ' + C('# where are they?'), ...bl.slice(0, 7).map((b, i) => `  logical ${i} → physical ${N(b)}`).concat(bl.length > 7 ? ['  …'] : [])], hl: [1] }; },
        panel: st => { const ch = chunk(st.txt), bl = alloc(ch.length); let runs = bl.length ? 1 : 0; for (let i = 1; i < bl.length; i++) if (bl[i] !== bl[i - 1] + 1) runs++; return { title: 'notes.txt', rows: [{ k: 'Size', v: st.txt.length + ' bytes' }, { k: 'Blocks used', v: ch.length, hl: true }, { k: 'Contiguous runs', sub: 'fragments', v: runs }, { k: 'Wasted in last block', v: (ch.length * BS - st.txt.length) + ' bytes' }], foot: 'Real blocks are 4096 bytes, so a 1-byte file still uses a whole 4 KB block.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Inside an ext-style disk', tag: 'Play',
        body: `<p>Classic Unix file systems (ext2/3/4) split the disk into regions: a <b>superblock</b> (sizes, counts), two <b>bitmaps</b> (which inodes and blocks are free), the <b>inode table</b> (one record per file: type, size, owner, block pointers) and the <b>data blocks</b>.</p>
               <p>Create files and watch every structure each operation touches light up in turn.</p>`,
        note: ['Notice', 'A file\'s <b>name is not in its inode</b>. Names live only in the parent directory\'s data block. In ext4 the root directory is always inode 2.'],
        scene(api) {
          const st = api.st, F = st.F; let timer = null;
          const draw = () => {
            const cur = F.touch[F.k] || null, isT = (kind, i) => cur && cur.kind === kind && cur.idx === i, past = (kind, i) => F.touch.slice(0, F.k).some(t => t.kind === kind && t.idx === i);
            const cls = (kind, i, base) => isT(kind, i) ? 'on' : past(kind, i) ? 'acc' : base;
            let s = '';
            // superblock
            s += R(20, 30, 92, 120, 'dark', 10) + T(66, 56, 'SUPER', 'fs-wb') + T(66, 74, 'BLOCK', 'fs-wb') + T(66, 100, `${F.ib.filter(x => !x).length} free ino`, 'fs-w', 'middle', 'style="font-size:10px"') + T(66, 116, `${F.db.filter(x => !x).length} free blk`, 'fs-w', 'middle', 'style="font-size:10px"') + T(66, 136, '4 KB blocks', 'fs-w', 'middle', 'style="font-size:10px;opacity:.7"');
            // bitmaps
            s += T(128, 26, 'INODE BITMAP', 'fs-s', 'start');
            F.ib.forEach((b, i) => s += R(128 + i * 24, 34, 21, 26, cls('ib', i, b ? 'full' : 'alt'), 4) + T(138.5 + i * 24, 52, b, b && !isT('ib', i) ? 'fs-w' : 'fs-m'));
            s += T(128, 84, 'DATA BITMAP', 'fs-s', 'start');
            F.db.forEach((b, i) => s += R(128 + (i % 8) * 24, 92 + Math.floor(i / 8) * 30, 21, 26, cls('db', i, b ? 'full' : 'alt'), 4) + T(138.5 + (i % 8) * 24, 110 + Math.floor(i / 8) * 30, b, b && !isT('db', i) ? 'fs-w' : 'fs-m'));
            // inode table
            s += T(334, 26, 'INODE TABLE', 'fs-s', 'start');
            F.ino.forEach((n, i) => {
              const x = 334 + (i % 4) * 86, y = 34 + Math.floor(i / 4) * 62;
              s += R(x, y, 80, 56, cls('ino', i, n ? '' : 'alt'), 7) + T(x + 6, y + 15, '#' + (i + 2), 'fs-s', 'start');
              if (n) s += T(x + 74, y + 15, n.t === 'd' ? 'dir' : 'file', 'fs-s', 'end') + T(x + 40, y + 32, i === 0 ? '/' : esc(n.name), 'fs-m') + T(x + 40, y + 48, `→ [${n.blocks.join(',')}]`, 'fs-s');
            });
            // data blocks
            s += T(20, 180, 'DATA BLOCKS', 'fs-s', 'start');
            F.data.forEach((d, i) => {
              const x = 20 + (i % 8) * 81, y = 188 + Math.floor(i / 8) * 92;
              s += R(x, y, 76, 86, cls('data', i, d ? '' : 'alt'), 7) + T(x + 6, y + 14, i, 'fs-s', 'start');
              if (d && d.dir) d.dir.slice(0, 5).forEach((e, k) => s += T(x + 6, y + 30 + k * 12, esc((e[0].length > 7 ? e[0].slice(0, 6) + '…' : e[0]).padEnd(8, ' ')) + e[1], 'fs-m', 'start', 'style="font-size:10px;white-space:pre"'));
              if (d && d.dir && d.dir.length > 5) s += T(x + 70, y + 14, '+' + (d.dir.length - 5), 'fs-s', 'end');
              if (d && d.txt) s += T(x + 38, y + 50, esc(d.txt), 'fs-m', 'middle', 'style="font-size:10px"');
            });
            if (cur) s += R(20, 378, 650, 0.1, '') + T(345, 386, `write ${F.k + 1} of ${F.touch.length}:  ${esc(cur.msg)}`, 'fs-b');
            api.svg(SVG(690, 396, s));
          };
          const play = () => { clearInterval(timer); F.k = 0; draw(); api.refresh(); timer = setInterval(() => { if (F.k >= F.touch.length - 1) { clearInterval(timer); timer = null; return; } F.k++; draw(); api.refresh(); }, 750); };
          const o = api.overlay(`<button class="sbtn pri" data-o="touch">touch (new file)</button><button class="sbtn" data-o="append">append a block</button><button class="sbtn" data-o="mkdir">mkdir</button><button class="sbtn" data-o="rm">rm</button><button class="sbtn" data-o="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const op = e.target.closest('[data-o]')?.dataset.o; if (!op) return;
            if (op === 'reset') { clearInterval(timer); Object.assign(F, fresh()); draw(); api.refresh(); return; }
            const err = fsOp(F, op); if (err) return api.toast(err);
            play();
          });
          api.onLeave(() => clearInterval(timer));
          draw();
        },
        code: st => ({ title: 'Writes for the last operation', lines: st.F.log.length ? st.F.log.map((l, i) => `${N(i + 1)}. ${esc(l)}`) : [C('// click an operation')], hl: st.F.k >= 0 ? [st.F.k] : [] }),
        panel: st => ({ title: 'Disk', rows: [{ k: 'Inodes used', v: st.F.ib.filter(Boolean).length + ' / 8' }, { k: 'Blocks used', v: st.F.db.filter(Boolean).length + ' / 16' }, { k: 'This operation', v: st.F.touch.length + ' writes', hl: true }, { k: 'Total disk writes', v: st.F.writes }], foot: '<code>df -i</code> shows inode usage; <code>ls -i</code> shows each file\'s inode number.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Walking a path', tag: 'Play',
        body: `<p>To open <code>/home/ada/notes.txt</code> the kernel starts at the root inode, reads its directory block, finds <code>home</code>'s inode number, reads <em>that</em> inode, and so on, one component at a time.</p>
               <p>Step through it and count disk reads. Then walk it again: the <b>dentry cache</b> remembers every lookup.</p>`,
        note: ['Why it matters', 'Path lookup is one of the hottest paths in the kernel. Linux caches names (dentries) and inodes in RAM and walks cached paths without taking locks (RCU walk).'],
        scene(api) {
          const st = api.st; let timer = null;
          const o = api.overlay(PATHS.map((p, i) => `<button class="sbtn ${st.path === p ? 'pri' : ''}" data-p="${i}">${p.split('/').pop()}</button>`).join('') + `<button class="sbtn pri" data-a="go">▶ Walk</button><button class="sbtn" data-a="flush">Drop caches</button>`, 'bottom');
          const start = () => { clearInterval(timer); st.wk = -1; st.reads = 0; plan = walkPlan(st.path); timer = setInterval(() => { if (!stepP()) clearInterval(timer); }, 700); stepP(); };
          let plan = walkPlan(st.path);
          const stepP = () => {
            if (st.wk >= plan.steps.length - 1) return false;
            st.wk++; const p = plan.steps[st.wk]; p.cached = st.dc.has(p.key); if (!p.cached) st.reads += p.file ? 1 : 2;
            if (st.wk === plan.steps.length - 1) { plan.steps.forEach(q => { if (q.hit !== null || q.file) st.dc.add(q.key); }); api.toast(plan.err ? 'ENOENT: no such file or directory' : st.reads ? `Found it: <b>${st.reads}</b> disk reads` : 'All from the dentry cache: <b>0</b> disk reads'); }
            drawP(); api.refresh(); return st.wk < plan.steps.length - 1;
          };
          const drawP = () => drawWith(plan);
          const drawWith = W => {
            let s = T(20, 24, `open("${st.path}")`, 'fs-b', 'start');
            W.steps.forEach((p, i) => {
              if (i > st.wk) return;
              const y = 40 + i * 78, d = TREE[p.ino], now = i === st.wk;
              s += R(20, y, 120, 62, now ? 'on' : 'acc', 8) + T(80, y + 22, 'inode ' + p.ino, 'fs-b') + T(80, y + 40, p.file ? 'file' : 'dir', 'fs-s') + T(80, y + 55, p.cached ? 'cached ✓' : 'read from disk', 'fs-s', 'middle', p.cached ? 'style="fill:var(--accent)"' : '');
              s += L(140, y + 31, 176, y + 31, '', 'marker-end="url(#fs-ar)"');
              if (p.file) s += R(180, y, 300, 62, now ? 'on' : '', 8) + T(190, y + 18, `data block ${d.blk}`, 'fs-s', 'start') + T(190, y + 42, `"${esc(d.file)}"`, 'fs-m', 'start');
              else {
                s += R(180, y, 480, 62, now ? 'on' : '', 8) + T(190, y + 16, `dir block ${d.blk} · looking for "${p.find}"`, 'fs-s', 'start');
                d.dir.forEach((e, k) => { const x = 190 + k * 92, m = e[0] === p.find; s += R(x, y + 24, 86, 30, m ? 'full' : 'alt', 6) + T(x + 43, y + 44, esc(e[0]) + ' ' + e[1], m ? 'fs-w' : 'fs-m', 'middle', 'style="font-size:11px"'); });
                if (p.hit && i < st.wk) { const k = d.dir.findIndex(e => e[0] === p.find), x = 190 + k * 92 + 43; s += `<path d="M ${x} ${y + 54} L ${x} ${y + 68} L 80 ${y + 68} L 80 ${y + 76}" class="fs-l acc" marker-end="url(#fs-ara)"/>`; }
                if (!p.hit && now) s += T(420, y + 84, `"${p.find}" not found → ENOENT`, 'fs-b', 'middle', 'style="fill:var(--bad)"');
              }
            });
            if (st.wk < 0) s += T(345, 200, 'press ▶ Walk', 'fs-s');
            api.svg(SVG(690, Math.max(380, 64 + W.steps.length * 78), s));
          };
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.p) { st.path = PATHS[+b.dataset.p]; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); start(); }
            if (b.dataset.a === 'go') start();
            if (b.dataset.a === 'flush') { st.dc = new Set(); api.toast('echo 2 > /proc/sys/vm/drop_caches'); start(); }
          });
          api.onLeave(() => clearInterval(timer));
          start();
        },
        code: st => { const W = walkPlan(st.path); return { title: 'What the kernel does', lines: [K('struct') + ' inode *ino = root_inode;   ' + C('// inode 2'), K('for each') + ' component c ' + K('in') + ' path:', '    dir = read_dir_blocks(ino);', '    num = lookup(dir, c);', '    ' + K('if') + ' (!num) ' + K('return') + ' -ENOENT;', '    ino = read_inode(num);', K('return') + ' ino;   ' + C('// then read its data blocks')], hl: st.wk < 0 ? [0] : W.steps[st.wk] && W.steps[st.wk].file ? [6] : W.err && st.wk === W.steps.length - 1 ? [4] : [2, 3, 5] }; },
        panel: st => ({ title: 'This lookup', rows: [{ k: 'Path', v: st.path.split('/').pop() }, { k: 'Components', v: st.path.split('/').filter(Boolean).length }, { k: 'Disk reads', v: st.reads, hl: true }, { k: 'Cached entries', v: st.dc.size }], foot: 'Try <code>ls -i /home/ada</code> and <code>stat /home/ada/notes.txt</code> to see real inode numbers.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Hard links vs symlinks', tag: 'Play',
        body: `<p>A <b>hard link</b> is just another directory entry pointing at the <b>same inode</b>; the inode counts its links and is only freed when the count hits 0. A <b>symbolic link</b> is a tiny file whose content is a <b>path</b>, followed at open time.</p>
               <p>Make both, then delete the original.</p>`,
        note: ['Rules', 'Hard links can\'t cross file systems or point to directories (that could create loops). Symlinks can point anywhere, even at nothing.'],
        scene(api) {
          const st = api.st, l = st.ln;
          const draw = () => {
            const ents = [];
            if (l.orig) ents.push(['notes.txt', l.orig === 1 ? 47 : 60]);
            if (l.hard) ents.push(['hard.txt', 47]);
            if (l.soft) ents.push(['soft.txt', 52]);
            const links47 = ents.filter(e => e[1] === 47).length;
            let s = T(40, 28, 'directory /home/ada', 'fs-s', 'start') + T(400, 28, 'inodes', 'fs-s', 'start');
            s += R(30, 38, 220, 30 + Math.max(1, ents.length) * 52, 'alt', 10);
            const IY = { 47: 60, 52: 190, 60: 300 };
            ents.forEach(([n, i], k) => {
              const y = 52 + k * 52; s += R(44, y, 192, 40, n === 'soft.txt' ? 'on' : '', 8) + T(56, y + 25, n, 'fs-m', 'start') + T(224, y + 25, '→ ' + i, 'fs-s', 'end');
              s += `<path d="M 236 ${y + 20} C 310 ${y + 20}, 320 ${IY[i] + 30}, 396 ${IY[i] + 30}" class="fs-l ${n === 'soft.txt' ? '' : 'acc'}" marker-end="url(#${n === 'soft.txt' ? 'fs-ar' : 'fs-ara'})"/>`;
            });
            if (links47 || l.hard || l.orig === 1) s += links47 ? R(400, IY[47], 260, 76, 'acc', 10) + T(414, IY[47] + 22, 'inode 47 · regular file', 'fs-b', 'start') + T(414, IY[47] + 42, `links: ${links47}`, 'fs-m', 'start') + T(414, IY[47] + 62, 'data: "Buy milk. Learn inodes."', 'fs-s', 'start')
              : R(400, IY[47], 260, 76, 'alt', 10, 'style="stroke-dasharray:5 4"') + T(530, IY[47] + 42, 'inode 47 freed (links = 0)', 'fs-s');
            if (l.soft) s += R(400, IY[52], 260, 76, 'on', 10) + T(414, IY[52] + 22, 'inode 52 · symlink', 'fs-b', 'start') + T(414, IY[52] + 42, 'links: 1', 'fs-m', 'start') + T(414, IY[52] + 62, 'data: "notes.txt"  (a path!)', 'fs-s', 'start');
            if (l.soft) { const tgt = ents.find(e => e[0] === 'notes.txt'); s += tgt ? `<path d="M 530 ${IY[52]} C 600 ${IY[52] - 40}, 300 ${80}, 236 ${72}" class="fs-l" style="stroke-dasharray:4 4" marker-end="url(#fs-ar)"/>` : T(530, IY[52] + 96, 'dangling: "notes.txt" no longer exists', 'fs-b', 'middle', 'style="fill:var(--bad)"'); }
            if (l.orig === 2) s += R(400, IY[60], 260, 60, 'acc', 10) + T(414, IY[60] + 24, 'inode 60 · regular file (new)', 'fs-b', 'start') + T(414, IY[60] + 44, 'data: "a brand new file"', 'fs-s', 'start');
            // cat results
            const cat = n => { const e = ents.find(x => x[0] === n); if (!e) return 'No such file or directory'; if (e[1] === 52) { const t = ents.find(x => x[0] === 'notes.txt'); return t ? (t[1] === 47 ? 'Buy milk. Learn inodes.' : 'a brand new file') : 'No such file or directory (dangling)'; } return e[1] === 47 ? 'Buy milk. Learn inodes.' : 'a brand new file'; };
            s += R(30, 290, 330, 60, 'dark', 10);
            ['hard.txt', 'soft.txt'].forEach((n, k) => s += T(42, 314 + k * 24, `$ cat ${n}: ${esc(cat(n).replace(' (dangling)', ''))}`, 'fs-w', 'start', 'style="font-size:11px"'));
            api.svg(SVG(690, 384, s));
          };
          const o = api.overlay(`<button class="sbtn" data-a="hard">ln (hard)</button><button class="sbtn" data-a="soft">ln -s (soft)</button><button class="sbtn" data-a="rm">rm notes.txt</button><button class="sbtn" data-a="new">new notes.txt</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'hard') { if (l.orig !== 1) return api.toast('notes.txt must exist (inode 47)'); l.hard = true; }
            if (a === 'soft') l.soft = true;
            if (a === 'rm') { if (!l.orig) return api.toast('Already gone'); const was = l.orig; l.orig = 0; api.toast(was === 1 && l.hard ? 'Name gone, but inode 47 still has 1 link: data safe' : 'Removed the name'); }
            if (a === 'new') { if (l.orig) return api.toast('notes.txt already exists'); l.orig = 2; if (l.soft) api.toast('The symlink now resolves to the <b>new</b> file!'); }
            if (a === 'reset') Object.assign(l, { hard: false, soft: false, orig: 1 });
            draw(); api.refresh();
          });
          draw();
        },
        code: st => ({ title: 'Shell', lines: ['$ ln notes.txt hard.txt', '$ ln -s notes.txt soft.txt', '$ ls -li', `  ${N(47)} -rw-r--r-- ${N(st.ln.hard ? (st.ln.orig === 1 ? 2 : 1) : 1)} ada  hard.txt`, `  ${N(52)} lrwxrwxrwx ${N(1)} ada  soft.txt -> notes.txt`, '$ rm notes.txt     ' + C('# unlink(): links--')], hl: [st.ln.orig ? (st.ln.soft ? 1 : 0) : 5] }),
        panel: st => { const l = st.ln, n = (l.orig === 1 ? 1 : 0) + (l.hard ? 1 : 0); return { title: 'Link counts', rows: [{ k: 'inode 47', sub: 'the original data', v: n ? n + ' links' : 'freed', hl: true }, { k: 'hard.txt', v: l.hard ? (n ? 'works' : '–') : '–' }, { k: 'soft.txt', v: l.soft ? (l.orig ? 'works' : 'dangling') : '–' }], foot: '<code>rm</code> really calls <code>unlink()</code>: it removes a name, not necessarily the file.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'The VFS layer', tag: 'Concept',
        body: `<p>Linux supports dozens of file systems, yet <code>read()</code> works the same on all of them. The <b>Virtual File System</b> is a common interface: every file system fills in a table of function pointers, and the VFS calls through it.</p>
               <p>Pick a mount and read a file. Same syscall, very different journeys.</p>`,
        note: ['Everything is a file', '<code>/proc</code> and <code>/sys</code> aren\'t on any disk: their "files" are generated by kernel code the moment you read them.'],
        scene(api) {
          const st = api.st; let raf = null;
          const draw = (f = -1) => {
            const M = MNT[st.mnt];
            let s = T(20, 26, '$ findmnt   (click a mount)', 'fs-s', 'start');
            MNT.forEach((m, i) => { const y = 36 + i * 50; s += `<g data-id="${i}">` + R(20, y, 240, 42, i === st.mnt ? 'on' : '', 8) + T(32, y + 17, m.mp, 'fs-m', 'start') + T(248, y + 17, m.fs, 'fs-b', 'end') + T(32, y + 33, m.dev, 'fs-s', 'start') + `</g>`; });
            const L5 = [['process', `read(fd, buf, 4096)`], ['system call', 'ksys_read() → vfs_read()'], ['VFS', 'file->f_op->read_iter(…)'], [M.fs, M.fn + '()'], ['backend', M.back]];
            const pos = f < 0 ? -1 : f < .5 ? f * 2 * 4 : (1 - f) * 2 * 4;
            L5.forEach(([a, b], i) => { const y = 36 + i * 62, on = f >= 0 && Math.round(pos) === i; s += R(290, y, 380, 48, on ? 'on' : i === 2 ? 'acc' : i === 3 ? 'full' : 'alt', 8) + T(304, y + 20, a, i === 3 && !on ? 'fs-wb' : 'fs-b', 'start') + T(304, y + 38, esc(b), i === 3 && !on ? 'fs-w' : 'fs-s', 'start'); if (i < 4) s += L(480, y + 48, 480, y + 62, '', 'marker-end="url(#fs-ar)"'); });
            s += R(20, 330, 650, 44, 'dark', 10) + T(34, 357, `$ cat ${esc(M.p.length > 30 ? '…' + M.p.slice(-28) : M.p)}  →  ${f >= 0 && f < 1 ? '…' : esc(st.vfsOut)}`, 'fs-w', 'start');
            api.svg(SVG(690, 386, s));
          };
          const go = () => { cancelAnimationFrame(raf); const t0 = performance.now(); const fr = () => { const f = Math.min(1, (performance.now() - t0) / 1500); if (f >= 1) { const o = MNT[st.mnt].out; st.vfsOut = typeof o === 'function' ? o() : o; draw(); api.refresh(); return; } draw(f); raf = requestAnimationFrame(fr); }; fr(); };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.mnt = +g.dataset.id; st.vfsOut = ''; api.refresh(); go(); });
          const o = api.overlay(`<button class="sbtn pri" data-r>read() it again</button>`, 'bottom'); o.querySelector('[data-r]').onclick = go;
          api.onLeave(() => cancelAnimationFrame(raf));
          go();
        },
        code: st => { const M = MNT[st.mnt]; const tbl = { ext4: ['ext4_file_operations', 'ext4_file_read_iter', 'ext4_file_write_iter'], tmpfs: ['shmem_file_operations', 'shmem_file_read_iter', 'generic_file_write_iter'], proc: ['proc_seq_file_ops', 'seq_read_iter', '—'], nfs4: ['nfs_file_operations', 'nfs_file_read', 'nfs_file_write'], vfat: ['fat_file_operations', 'generic_file_read_iter', 'generic_file_write_iter'] }[M.fs]; return { title: (M.fs === 'tmpfs' ? 'mm/shmem' : 'fs/' + M.fs.replace('4', '').replace('v', '')) + ' (simplified)', lines: [K('const struct') + ' file_operations', '        ' + tbl[0] + ' = {', '    .read_iter  = ' + N(tbl[1]) + ',', '    .write_iter = ' + tbl[2] + ',', '    .mmap       = …,', '    .fsync      = …,', '};', '', C('// VFS, for every file system:'), 'ret = file->f_op->read_iter(&amp;kiocb, &amp;iter);'], hl: [2, 9] }; },
        panel: st => { const M = MNT[st.mnt]; return { title: M.p.length > 26 ? '…' + M.p.slice(-24) : M.p, rows: [{ k: 'File system', v: M.fs, hl: true }, { k: 'Mounted on', v: M.mp }, { k: 'Source', v: M.dev }], foot: '<code>cat /proc/filesystems</code> lists every file system your kernel knows.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Deep dive: pointers vs extents', tag: 'Deep dive',
        body: `<p>ext2/ext3 inodes hold <b>15 block pointers</b>: 12 direct, then single, double and triple <b>indirect</b> blocks (each holding 1,024 more pointers). A huge file needs millions of pointers.</p>
               <p>ext4 uses <b>extents</b> instead: "1,000 blocks starting at block 50,000" in one 12-byte record. Grow the file and compare the metadata.</p>`,
        note: ['Real limits', 'An ext4 extent covers up to 32,768 blocks (128 MiB). The inode holds 4 extents; beyond that they spill into an <b>extent tree</b>.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const bytes = SIZES[st.sz], P = ptrPlan(bytes), E = extPlan(P.n, st.frag);
            let s = T(345, 26, `file size: ${fmtB(bytes)}  =  ${P.n.toLocaleString('en-US')} blocks of 4 KiB`, 'fs-b');
            // pointer inode
            s += T(30, 54, 'ext3: block pointers', 'fs-b', 'start');
            s += R(30, 64, 300, 52, 'alt', 8);
            for (let i = 0; i < 15; i++) {
              const x = 38 + i * 19, used = i < 12 ? i < P.dir : i === 12 ? P.s1 > 0 : i === 13 ? P.s2 > 0 : P.s3 > 0;
              s += R(x, 72, 16, 36, used ? (i < 12 ? 'full' : 'hot') : '', 3);
            }
            s += T(38, 132, '12 direct', 'fs-s', 'start') + T(266, 132, 'S  D  T', 'fs-s', 'start');
            const lv = [['direct', P.dir, 0], ['single indirect', P.s1, P.s1 ? 1 : 0], ['double indirect', P.s2, P.s2 ? 1 + Math.ceil(P.s2 / 1024) : 0], ['triple indirect', P.s3, P.s3 ? 1 + Math.ceil(P.s3 / 1048576) + Math.ceil(P.s3 / 1024) : 0]];
            lv.forEach(([n, c, m], i) => { const y = 150 + i * 34; s += R(30, y, 300, 28, c ? 'acc' : 'alt', 6) + T(40, y + 18, n, 'fs-t', 'start') + T(320, y + 18, c ? `${big(c)} blk · ${big(m)} meta` : '—', 'fs-s', 'end'); });
            s += T(30, 310, `pointer blocks needed: ${P.meta.toLocaleString('en-US')}`, 'fs-b', 'start') + T(30, 328, `worst-case lookups to find a block: ${P.depth}`, 'fs-s', 'start');
            // extents
            s += T(370, 54, 'ext4: extents', 'fs-b', 'start');
            s += R(370, 64, 300, 52, 'alt', 8);
            const shown = Math.min(4, E.ext);
            for (let i = 0; i < 4; i++) s += R(378 + i * 72, 72, 66, 36, i < shown ? 'full' : '', 5) + (i < shown ? T(411 + i * 72, 95, E.ext > 4 ? 'index' : 'extent', 'fs-w', 'middle', 'style="font-size:10px"') : '');
            s += T(378, 132, E.ext > 4 ? 'inode holds index entries → tree' : 'all extents fit inside the inode', 'fs-s', 'start');
            s += R(370, 150, 300, 28, 'acc', 6) + T(380, 168, 'extents', 'fs-t', 'start') + T(660, 168, big(E.ext), 'fs-m', 'end');
            s += R(370, 184, 300, 28, 'alt', 6) + T(380, 202, 'tree depth', 'fs-t', 'start') + T(660, 202, E.depth, 'fs-m', 'end');
            s += R(370, 218, 300, 28, 'alt', 6) + T(380, 236, 'run length', 'fs-t', 'start') + T(660, 236, st.frag ? '16 blocks (fragmented)' : 'up to 32,768 (contiguous)', 'fs-s', 'end');
            s += T(370, 310, `extent blocks needed: ${E.meta.toLocaleString('en-US')}`, 'fs-b', 'start') + T(370, 328, `vs ${P.meta.toLocaleString('en-US')} pointer blocks`, 'fs-s', 'start');
            // bar compare (log)
            const lg = v => v ? Math.log10(v + 1) / 6 * 640 : 0;
            const lg2 = v => Math.max(3, Math.min(520, v ? Math.log10(v + 1) / 6 * 520 : 0));
            s += R(130, 342, lg2(P.meta), 10, 'hot', 3) + T(124, 351, 'pointers', 'fs-s', 'end') + T(136 + lg2(P.meta), 351, 'log scale', 'fs-s', 'start');
            s += R(130, 358, lg2(E.meta), 10, 'full', 3) + T(124, 367, 'extents', 'fs-s', 'end');
            api.svg(SVG(690, 380, s));
          };
          const o = api.overlay(`<span class="slider">file size <input type="range" min="0" max="${SIZES.length - 1}" value="${st.sz}" id="fs-sz"></span><button class="sbtn ${st.frag ? 'pri' : ''}" data-f>${st.frag ? 'Fragmented disk' : 'Contiguous disk'}</button>`, 'bottom');
          o.querySelector('#fs-sz').oninput = e => { st.sz = +e.target.value; draw(); api.refresh(); };
          o.querySelector('[data-f]').onclick = e => { st.frag = !st.frag; e.target.textContent = st.frag ? 'Fragmented disk' : 'Contiguous disk'; e.target.classList.toggle('pri', st.frag); draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: 'ext4 on-disk extent (fs/ext4/ext4_extents.h)', lines: [K('struct') + ' ext4_extent {', '    __le32  ee_block;     ' + C('// first logical block'), '    __le16  ee_len;       ' + C('// up to 32768 blocks'), '    __le16  ee_start_hi;  ' + C('// physical block,'), '    __le32  ee_start_lo;  ' + C('//   48 bits total'), '};                        ' + C('// 12 bytes'), '', '$ filefrag big.iso', `big.iso: ${N(extPlan(ptrPlan(SIZES[st.sz]).n, st.frag).ext)} extents found`], hl: [7, 8] }),
        panel: st => { const P = ptrPlan(SIZES[st.sz]), E = extPlan(P.n, st.frag); return { title: fmtB(SIZES[st.sz]), rows: [{ k: 'Data blocks', v: P.n.toLocaleString('en-US') }, { k: 'Pointer metadata', v: (P.meta * 4).toLocaleString('en-US') + ' KiB' }, { k: 'Extent metadata', v: (E.meta * 4).toLocaleString('en-US') + ' KiB', hl: true }], foot: 'Max file with ext3-style pointers and 4 KiB blocks: (12 + 1024 + 1024² + 1024³) blocks ≈ 4 TiB.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Blocks, bitmaps, inodes, directories, links, the VFS and extents. Click each region of the disk to recall its job. Next: what happens when the power fails <b>halfway through</b> an update.</p>`,
        quiz: [
          { q: 'Where is a file\'s name stored?', o: ['In its inode', 'In the superblock', 'In its parent directory\'s data block', 'In the data bitmap'], a: 2, why: 'Directories map names to inode numbers. That\'s why one inode can have several names (hard links).' },
          { q: 'You <code>rm</code> a file that has a second hard link. What happens to its data?', o: ['It is deleted', 'Nothing: the inode still has 1 link', 'The other link becomes a symlink', 'It moves to the trash'], a: 1, why: 'unlink() removes one name and decrements the link count; data is freed only at 0.' },
          { q: 'Why do extents beat block pointers for large files?', o: ['They encrypt data', 'One record describes a whole contiguous run of blocks', 'They make blocks bigger', 'They skip the inode'], a: 1, why: 'A single 12-byte extent can map up to 128 MiB, instead of 32,768 separate pointers.' },
        ],
        scene(api) {
          const st = api.st;
          const REG = [['sb', 0, 1.2, 'Superblock: sizes, counts, magic'], ['ib', 1.5, 1.2, 'Inode bitmap: which inodes are free'], ['db', 3, 1.2, 'Data bitmap: which blocks are free'], ['it', 4.5, 3, 'Inode table: type, size, pointers'], ['dt', 7.8, 5, 'Data blocks: file bytes + directories']];
          const draw = () => {
            Iso.reset(34); let s = Iso.box(-0.5, -0.5, -0.4, 13.8, 3.2, 0.4, { cls: 'board' });
            REG.forEach(([id, x, w, t]) => s += Iso.box(x, 0, 0, w, 2.2, id === st.qreg ? 1.4 : 0.9, { cls: 'click' + (id === st.qreg ? ' on' : ''), id, extra: Iso.textL(x + w / 2, 2.2, 0.45, id.toUpperCase(), '', 11) }));
            const r = REG.find(q => q[0] === st.qreg); if (r) s += Iso.pill(r[1] + r[2] / 2, 1.1, 1.4, r[3], 'acc', 90);
            else s += Iso.pill(6.4, 1.1, 1, 'click a region of the disk', 'soft blink', 80);
            api.svg(Iso.svg(s, 40, 600, 360));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.qreg = g.dataset.id; draw(); } });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Inode', sub: 'metadata + pointers', v: 'ls -i' }, { k: 'Directory', sub: 'name → inode table', v: 'dentry' }, { k: 'Hard / soft link', sub: 'same inode / a path', v: 'ln (-s)' }, { k: 'VFS', sub: 'one API, many FSes', v: 'f_op' }, { k: 'Extents', sub: 'runs, not pointers', v: 'ext4' }] }),
      },
    ],
  });
})();
