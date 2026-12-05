// Lesson · File Systems
(() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .box.ok .ft{fill:#3ccf6e} svg .box.ok .fr{fill:#1f9a4b}
    svg .box.bad .ft{fill:#ff5a5a} svg .box.bad .fr{fill:#b23b3b}
    .fs-flat text{font:600 14px var(--sans);fill:var(--ink)} .fs-flat .sm{font:500 12px var(--sans);fill:var(--ink2)} .fs-flat .mono{font:600 13px var(--mono)}
    .fs-flat .row{cursor:pointer} .fs-flat .row rect{fill:transparent;stroke:none} .fs-flat .row:hover rect{fill:var(--panel2)}
    .fs-flat .row.sel rect{fill:var(--accent-soft);stroke:var(--accent)} .fs-flat .tl{stroke:var(--line);stroke-width:1.5;fill:none}
    .fs-flat .pathbar{fill:var(--face-l)} .fs-flat .patht{fill:#fff;font:700 14px var(--mono)}
    .fs-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
    .fs-chips button{font-family:var(--mono)!important;font-size:13px!important}
  `;
  document.head.appendChild(css);

  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const timers = api => {
    const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
    api.onLeave(clear);
    return { after: (ms, f) => ids.push(setTimeout(f, ms)), every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
  };
  const paint = (api, html) => { const had = api.stage.querySelector('svg.scene'); api.svg(html); if (had) api.stage.querySelector('svg.scene').style.animation = 'none'; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const COL = ['#4d8dff', '#e86fb0', '#3ccf6e', '#ff8a4c', '#b48cff', '#4cc9d9', '#e8c547'];
  const hex = s => [...s.padEnd(8, '\0')].map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ');

  // ---------- the disk: 64 numbered blocks ----------
  // o: color(i) -> css colour or null, hi: Set, path: [block order], click: bool, pop: i, labels
  function drawDisk(api, o = {}) {
    Iso.reset(o.u || 30);
    const G = 1.15, pos = i => [(i % 8) * G, Math.floor(i / 8) * G];
    let s = Iso.box(-.5, -.5, -.4, 8 * G + .35, 8 * G + .35, .4, { cls: 'board' });
    const idx = [...Array(64).keys()].sort((a, b) => (a % 8 + Math.floor(a / 8)) - (b % 8 + Math.floor(b / 8)));
    idx.forEach(i => {
      const [x, y] = pos(i), c = o.color ? o.color(i) : null, hi = o.hi && o.hi.has(i), h = hi ? .9 : c ? .6 : .3;
      const box = Iso.box(x, y, 0, 1, 1, h, { cls: (o.click ? 'click ' : '') + (hi ? 'on ' : c ? 'tint ' : '') + (o.pop === i ? 'pop' : ''), id: o.click ? 'b' + i : null, extra: Iso.textT(x + .5, y + .5, h, i, 'dark', 11) });
      s += c && !hi ? `<g style="--tint:${c}">${box}</g>` : box;
    });
    if (o.path && o.path.length > 1) s += Iso.line(o.path.map(i => { const [x, y] = pos(i); return [x + .5, y + .5, .92]; }), 'wire live');
    (o.pills || []).forEach(p => { const [x, y] = pos(p.at); s += Iso.pill(x + .5, y + .5, .9, p.t, p.cls || 'acc', p.lift ?? 40); });
    if (o.padB) Iso.P(8 * G, 8 * G, -o.padB);
    if (o.padT) Iso.P(0, 0, o.padT);
    paint(api, Iso.svg(s, 30, 560, 400));
  }

  // ---------- step 2: the directory tree ----------
  const TREE0 = () => ({ n: '/', open: true, kids: [
    { n: 'bin', open: false, kids: [{ n: 'ls' }, { n: 'bash' }] },
    { n: 'etc', open: false, kids: [{ n: 'hosts' }, { n: 'passwd' }] },
    { n: 'home', open: true, kids: [{ n: 'ada', open: true, kids: [{ n: 'notes.txt' }, { n: 'photos', open: true, kids: [{ n: 'cat.jpg' }] }] }] },
    { n: 'tmp', open: false, kids: [] },
  ] });
  function flat(root) { const out = []; const walk = (n, d, p) => { out.push({ n, d, p }); if (n.kids && n.open) n.kids.forEach(k => walk(k, d + 1, (p === '/' ? '' : p) + '/' + k.n)); }; walk(root, 0, '/'); return out; }

  // ---------- step 3: inodes ----------
  const FILES = [
    { name: 'notes.txt', ino: 1312, blocks: [9, 10, 11], size: '10,240', perm: '-rw-r--r--', c: COL[0] },
    { name: 'cat.jpg', ino: 1313, blocks: [19, 20, 21, 22, 23, 24], size: '23,904', perm: '-rw-r--r--', c: COL[1] },
    { name: 'song.mp3', ino: 1407, blocks: [3, 4, 30, 31, 45, 46, 47], size: '28,011', perm: '-rw-------', c: COL[2] },
    { name: 'todo.md', ino: 1520, blocks: [40], size: '612', perm: '-rw-rw-r--', c: COL[3] },
  ];
  const owner = {}; FILES.forEach((f, k) => f.blocks.forEach(b => owner[b] = k));

  // ---------- step 5: crash safety ----------
  const WR = {
    off: [['inode', 'write inode: size + pointer to block 42'], ['bitmap', 'write bitmap: mark block 42 used'], ['data', 'write the new text into block 42']],
    on: [['data', 'write the new text into free block 42'], ['jrnl', 'journal: new inode + bitmap'], ['commit', 'journal: COMMIT record'], ['inode', 'write inode in place'], ['bitmap', 'write bitmap in place'], ['done', 'journal: mark transaction done']],
  };
  function outcome(j, n) {
    if (!j) return n === 0 ? ['ok', 'Consistent: the old version'] : n >= 3 ? ['ok', 'Consistent: the new version'] : ['bad', 'CORRUPT: inode points at a block of garbage'];
    if (n < 3) return ['ok', 'Journal had no COMMIT → discarded. Old version, consistent.'];
    if (n < 6) return ['ok', 'Journal committed → replayed. New version, consistent.'];
    return ['ok', 'Consistent: the new version'];
  }

  const fixWS = L => { L.steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const c = f(st); c.lines = c.lines.map(l => l.replace(/(^|>)( +)(?=<|$)/g, (m, a, sp) => a + '\u00a0'.repeat(sp.length))); return c; }; } }); return L; };
  Course.register(fixWS({
    id: 'files',
    state: () => ({ raw: (() => { const r = Array(64).fill(''); 'Shopping list: milk, eggs, tea'.match(/.{1,8}/g).forEach((c, k) => r[5 + k] = c); 'Dear diary, today I learned'.match(/.{1,8}/g).forEach((c, k) => r[26 + k] = c); return r; })(), note: 'Hello, disk!', blk: 5, saved: [], tree: TREE0(), selP: '/home/ada', log: ['$ cd /home/ada'], fsel: 0, frag: null, fragSel: null, jr: true, wn: 0, crashed: false, booted: null, perm: 0o640 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A disk is just numbered blocks', tag: 'Concept',
        body: `<p>To the hardware, an SSD or hard drive is a long row of equal-sized <b>blocks</b>, numbered 0, 1, 2… (usually 4 KB each). You can say "read block 27", and that's all.</p>
               <p>No names, no folders. Click blocks to peek inside, then save a note.</p>`,
        note: ['The problem', 'Without a file system you would have to remember "my essay is in blocks 1,044,812 to 1,044,830". A file system remembers for you.'],
        scene(api) {
          const st = api.st; let pop = null;
          const draw = () => { drawDisk(api, { click: true, color: i => st.saved.includes(i) ? COL[0] : st.raw[i] ? '#9aa3b5' : null, hi: new Set([st.blk]), pop, pills: [{ at: st.blk, t: st.raw[st.blk] ? `"${st.raw[st.blk]}"` : 'empty: all zeros', cls: st.raw[st.blk] ? 'on' : 'soft', lift: 44 }], padT: 1.4 }); api.refresh(); };
          onClick(api, id => { st.blk = +id.slice(1); pop = st.blk; draw(); });
          const o = api.overlay(`<input class="sinput" id="nt" maxlength="40" value="${esc(st.note)}" style="width:230px;font-size:16px"><button class="sbtn pri" id="sv">💾 Save to free blocks</button>`, 'top');
          o.querySelector('#nt').oninput = e => st.note = e.target.value;
          o.querySelector('#sv').onclick = () => {
            st.saved.forEach(b => st.raw[b] = ''); st.saved = [];
            const chunks = (st.note || ' ').match(/.{1,8}/g);
            for (let i = 0, k = 0; i < 64 && k < chunks.length; i++) if (!st.raw[i]) { st.raw[i] = chunks[k++]; st.saved.push(i); }
            st.blk = st.saved[0]; pop = st.blk; draw();
            api.toast(`Saved! Now remember: blocks ${st.saved.join(', ')}…`);
          };
          draw();
        },
        code: st => ({ title: `$ read block ${st.blk}   (toy: 8-byte blocks)`, lines: ['<span class="c">// raw bytes, as the disk sees them</span>', `<span class="n">${String(st.blk * 8).padStart(4, '0')}</span>:  ${hex(st.raw[st.blk])}`, `ascii:  <span class="s">${esc(st.raw[st.blk].padEnd(8, '.'))}</span>`, '', '<span class="c">// real Linux: read block 27 of 4 KB</span>', 'dd if=/dev/sda bs=4096 skip=27 count=1'], hl: [1, 2] }),
        panel: st => ({ title: 'The disk', rows: [{ k: 'Blocks', v: 64 }, { k: 'Used', v: st.raw.filter(Boolean).length }, { k: 'Your note', v: st.saved.length ? 'blocks ' + st.saved.join(',') : '—', hl: st.saved.length > 0 }],
          foot: 'A 1 TB SSD has about <b>244 million</b> blocks of 4 KB.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Folders make a tree', tag: 'Play',
        body: `<p>A file system adds <b>names</b>. Files live in <b>directories</b> (folders), and directories live in other directories, making a <b>tree</b> that starts at the root, <code>/</code>.</p>
               <p>A file's <b>path</b> is the route from the root. Click folders to open them; add your own.</p>`,
        note: ['A directory is a file', 'Under the hood a directory is just a special file holding a list of <b>name → number</b> pairs. Next step: what the number means.'],
        scene(api) {
          const st = api.st;
          const find = p => flat(st.tree).find(r => r.p === p);
          const draw = () => {
            const rows = flat(st.tree), W = 640, rh = 30, H = Math.max(400, 90 + rows.length * rh);
            let s = `<svg class="scene fs-flat" viewBox="0 0 ${W} ${H}">`;
            s += `<rect class="pathbar" x="40" y="14" width="560" height="38" rx="9"/><text class="patht" x="56" y="38">${esc(st.selP)}</text>`;
            rows.forEach((r, k) => {
              const y = 66 + k * rh, x = 60 + r.d * 30, dir = !!r.n.kids;
              if (r.d) s += `<path class="tl" d="M${x - 16} ${y - 8} V${y + 14} H${x - 4}"/>`;
              s += `<g class="row ${st.selP === r.p ? 'sel' : ''}" data-id="${esc(r.p)}"><rect x="${x - 6}" y="${y}" width="${260 - r.d * 10}" height="${rh - 4}" rx="6"/><text x="${x}" y="${y + 19}">${dir ? (r.n.open ? '📂' : '📁') : '📄'} ${esc(r.n.n)}${dir && r.d ? '/' : ''}</text></g>`;
            });
            paint(api, s + '</svg>'); api.refresh();
          };
          onClick(api, p => { const r = find(p); if (!r) return; if (r.n.kids) r.n.open = st.selP === p ? !r.n.open : true; st.selP = p; st.log.push(r.n.kids ? `$ cd ${p}` : `$ cat ${p}`); draw(); });
          const add = dir => {
            let r = find(st.selP); if (!r) return;
            if (!r.n.kids) { const parent = st.selP.slice(0, st.selP.lastIndexOf('/')) || '/'; r = find(parent); st.selP = parent; }
            const base = dir ? 'new_folder' : 'file', taken = new Set(r.n.kids.map(k => k.n)); let i = 1, nm = dir ? base : base + '1.txt';
            while (taken.has(nm)) { i++; nm = dir ? base + i : base + i + '.txt'; }
            r.n.kids.push(dir ? { n: nm, open: false, kids: [] } : { n: nm }); r.n.open = true;
            const p = (st.selP === '/' ? '' : st.selP) + '/' + nm; st.log.push((dir ? '$ mkdir ' : '$ touch ') + p);
            if (r.n.kids.length > 6) api.toast('Busy folder! Real ones can hold millions of entries.');
            draw();
          };
          const o = api.overlay(`<button class="sbtn pri" id="d">+ Folder here</button><button class="sbtn pri" id="f">+ File here</button><button class="sbtn" id="r">Reset</button>`, 'bottom');
          o.querySelector('#d').onclick = () => add(true); o.querySelector('#f').onclick = () => add(false);
          o.querySelector('#r').onclick = () => { st.tree = TREE0(); st.selP = '/home/ada'; st.log = ['$ cd /home/ada']; draw(); };
          draw();
        },
        code: st => ({ title: 'Shell history', lines: st.log.slice(-8).map(l => l.replace(/^\$ (\w+)/, '<span class="k">$</span> <span class="k">$1</span>')), hl: [Math.min(7, st.log.length - 1)] }),
        panel: st => { const parts = st.selP.split('/').filter(Boolean);
          return { title: 'Selected', rows: [{ k: 'Path', v: esc(st.selP), hl: true }, { k: 'Depth', sub: 'folders from /', v: parts.length }, { k: 'Name', v: esc(parts[parts.length - 1] || '/') }],
            foot: 'Windows writes paths with backslashes and drive letters (<code>C:\\Users\\ada</code>); Linux and macOS use one tree with <code>/</code>.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Inodes: where a file really lives', tag: 'Play',
        body: `<p>Each file has a small record called an <b>inode</b>: size, owner, permissions, timestamps and the list of <b>blocks</b> holding its bytes. A directory just maps <b>names → inode numbers</b>.</p>
               <p>Click a file and watch its blocks light up in order.</p>`,
        note: ['Hard links', 'Since the name lives in the directory, not the inode, two names can point at the <b>same</b> inode. That\'s a hard link: <code>ln notes.txt n2.txt</code>.'],
        scene(api) {
          const st = api.st;
          const draw = () => { const f = FILES[st.fsel]; drawDisk(api, { color: i => owner[i] != null ? FILES[owner[i]].c : null, hi: new Set(f.blocks), path: f.blocks, pills: [{ at: f.blocks[0], t: 'inode ' + f.ino + ' →', cls: 'acc', lift: 48 }], padT: 1.2 }); api.refresh(); };
          const o = api.overlay(`<div class="fs-chips">${FILES.map((f, k) => `<button class="sbtn${k === st.fsel ? ' pri' : ''}" data-f="${k}">${f.name} → ${f.ino}</button>`).join('')}</div>`, 'top');
          o.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { st.fsel = +b.dataset.f; o.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('pri', x === b)); draw(); if (st.fsel === 2) api.toast('song.mp3 is scattered in 3 pieces'); });
          draw();
        },
        code: st => { const f = FILES[st.fsel];
          return { title: `$ stat ${f.name}`, lines: [`  File: <span class="s">${f.name}</span>`, `  Size: <span class="n">${f.size}</span>      Blocks: <span class="n">${f.blocks.length * 8}</span>   IO Block: <span class="n">4096</span>`, `Inode: <span class="n">${f.ino}</span>    Links: <span class="n">1</span>`, `Access: (<span class="n">${f.perm}</span>)  Uid: ada`, 'Modify: 2026-12-05 09:41:07', `blocks → <span class="n">${f.blocks.join(', ')}</span>`], hl: [5] }; },
        panel: st => ({ title: '$ ls -i /home/ada', rows: FILES.map((f, k) => ({ k: f.name, sub: f.blocks.length + ' blocks', v: f.ino, hl: k === st.fsel })),
          foot: 'The directory is a tiny table: name on the left, inode number on the right. Renaming a file only edits this table; no data moves.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Fragmentation', tag: 'Play',
        body: `<p>Files come and go and leave <b>holes</b>. A new big file may not fit in one hole, so it gets split across several: it is <b>fragmented</b>.</p>
               <p>Write and delete files, then <b>defragment</b> to pack every file back into one run.</p>`,
        note: ['Does it matter?', 'On a spinning hard drive, every jump between fragments costs a head seek of several milliseconds. SSDs have no head, so fragmentation barely matters there.'],
        scene(api) {
          const st = api.st, t = timers(api);
          if (!st.frag) { st.frag = { map: Array(64).fill(null), files: [], next: 0 }; [6, 9, 5, 8, 7, 10].forEach(n => write(st.frag, n)); [1, 3].forEach(k => del(st.frag, st.frag.files[k].id)); }
          const F = st.frag;
          const draw = () => {
            const sel = F.files.find(f => f.id === st.fragSel);
            drawDisk(api, { color: i => F.map[i] != null ? COL[F.map[i] % COL.length] : null, hi: sel ? new Set(blocksOf(F, sel.id)) : new Set(), path: sel ? blocksOf(F, sel.id) : null, padB: 1.4, click: true });
            api.refresh();
          };
          const o = api.overlay(`<button class="sbtn pri" id="w">+ Write a 9-block file</button><button class="sbtn" id="d">🗑 Delete one</button><button class="sbtn pri" id="g">🧹 Defragment</button>`, 'bottom');
          o.querySelector('#w').onclick = () => { t.clear(); const id = write(F, 9); if (id == null) { api.toast('Disk full!'); return; } st.fragSel = id; draw(); const n = runs(blocksOf(F, id)); if (n > 1) api.toast(`New file split into ${n} pieces`); };
          o.querySelector('#d').onclick = () => { t.clear(); if (!F.files.length) return; const f = F.files[Math.floor(Math.random() * F.files.length)]; del(F, f.id); st.fragSel = null; draw(); };
          o.querySelector('#g').onclick = () => {
            t.clear(); st.fragSel = null;
            // move one block per tick into its packed position
            const target = []; F.files.forEach(f => blocksOf(F, f.id).forEach(() => target.push(f.id)));
            let i = 0; const iv = t.every(70, () => {
              while (i < 64 && F.map[i] === (target[i] ?? null)) i++;
              if (i >= 64) { clearInterval(iv); draw(); api.toast('Every file is one tidy run now'); return; }
              const want = target[i] ?? null, j = want == null ? -1 : F.map.findIndex((v, k) => k > i && v === want);
              if (j < 0) F.map[i] = want; else { F.map[j] = F.map[i]; F.map[i] = want; }
              draw();
            });
          };
          onClick(api, id => { const v = F.map[+id.slice(1)]; st.fragSel = v; draw(); });
          draw();
        },
        code: st => { const F = st.frag || { files: [] };
          return { title: 'Where each file sits', lines: F.files.length ? F.files.map(f => { const b = blocksOf(F, f.id), r = runs(b); return `<span class="s">file${f.id}</span>  ${String(b.length).padStart(2, ' ')} blocks  ${r > 1 ? '<span class="k">' + r + ' fragments</span>' : '<span class="n">contiguous</span>'}`; }) : ['<span class="c">// empty disk</span>'], hl: F.files.map((f, k) => runs(blocksOf(F, f.id)) > 1 ? k : -1).filter(k => k >= 0) }; },
        panel: st => { const F = st.frag || { files: [], map: [] }, frag = F.files.filter(f => runs(blocksOf(F, f.id)) > 1).length;
          return { title: 'Disk health', rows: [{ k: 'Files', v: F.files.length }, { k: 'Fragmented files', v: frag, hl: frag > 0 }, { k: 'Free blocks', v: (F.map || []).filter(v => v == null).length }],
            foot: 'Modern file systems like ext4 avoid most fragmentation by grabbing runs of blocks (<b>extents</b>) and delaying allocation until they know a file\'s size.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Surviving a crash: journaling', tag: 'Deep dive',
        body: `<p>Saving a file takes <b>several</b> separate disk writes: the data, the inode, the free-block bitmap. Lose power halfway and the disk can be left <b>inconsistent</b>.</p>
               <p>A <b>journal</b> writes down the plan first, then a COMMIT, then does it. Step the writes, pull the plug mid-way, and reboot. Try with the journal on and off.</p>`,
        note: ['ext4 default', 'Linux\'s ext4 runs in <b>ordered</b> mode by default: data blocks go to disk first, then the metadata changes are journaled and committed, as shown here.'],
        scene(api) {
          const st = api.st;
          const R = { jrnl: [.3, .5, 2.4, 6.4], inode: [3.6, .5, 2.6, 2.2], bitmap: [3.6, 3.6, 2.6, 2.2], data: [7.4, .5, 2.6, 5.3] };
          const draw = () => {
            const seq = WR[st.jr ? 'on' : 'off'];
            let done = seq.slice(0, st.wn).map(w => w[0]);
            // after a reboot the journal is either thrown away or replayed
            if (st.jr && st.booted && st.wn < seq.length) done = st.wn < 3 ? ['data'] : ['data', 'inode', 'bitmap'];
            Iso.reset(32);
            let s = Iso.box(-.4, -.4, -.4, 11, 7.6, .4, { cls: 'board' });
            const res = st.booted ? outcome(st.jr, st.wn) : null;
            Object.entries(R).forEach(([k, [x, y, w, d]]) => {
              if (k === 'jrnl' && !st.jr) { s += Iso.box(x, y, 0, w, d, .25, { cls: 'ghost' }); return; }
              const wrote = k === 'jrnl' ? done.includes('jrnl') && !done.includes('done') : done.includes(k);
              const committed = k === 'jrnl' && done.includes('commit') && !done.includes('done');
              const bad = res && res[0] === 'bad' && k === 'inode', dark = st.crashed;
              s += Iso.box(x, y, 0, w, d, wrote ? 1 : .5, { cls: bad ? 'bad' : dark ? 'plain' : committed ? 'ok' : wrote ? 'on' : '', extra: Iso.textL(x + w / 2, y + d, wrote ? .5 : .25, { jrnl: 'JOURNAL', inode: 'INODE', bitmap: 'BITMAP', data: 'BLOCK 42' }[k], '', 11) });
            });
            const cur = seq[st.wn];
            if (st.crashed) s += Iso.pill(4, -.4, 1.6, '⚡ POWER LOST after ' + st.wn + ' of ' + seq.length + ' writes', 'on', 30);
            else if (res) s += Iso.pill(4, -.4, 1.6, res[1].length > 44 ? res[1].slice(0, res[1].indexOf('.') + 1) : res[1], res[0] === 'bad' ? 'on' : 'acc', 40);
            else if (cur) s += Iso.pill(4, -.4, 1.6, 'next: ' + cur[1], 'soft', 30);
            else s += Iso.pill(4, -.4, 1.6, 'saved safely ✓', 'acc', 30);
            paint(api, Iso.svg(s, 30)); api.refresh();
          };
          const o = api.overlay(`<button class="sbtn" id="j"></button><button class="sbtn pri" id="s">Write ▸</button><button class="sbtn" id="c">⚡ Pull the plug</button><button class="sbtn pri" id="b">↻ Reboot</button>`, 'bottom');
          const lab = () => o.querySelector('#j').textContent = st.jr ? 'Journal: ON' : 'Journal: OFF';
          const reset = () => { st.wn = 0; st.crashed = false; st.booted = null; };
          o.querySelector('#j').onclick = () => { st.jr = !st.jr; reset(); lab(); draw(); };
          o.querySelector('#s').onclick = () => { if (st.crashed) { api.toast('The power is off. Reboot first.'); return; } if (st.booted) reset(); else if (st.wn >= WR[st.jr ? 'on' : 'off'].length) reset(); else st.wn++; draw(); };
          o.querySelector('#c').onclick = () => { if (!st.crashed) { st.crashed = true; draw(); } };
          o.querySelector('#b').onclick = () => {
            if (!st.crashed) { reset(); draw(); return; }
            st.booted = true; st.crashed = false; const r = outcome(st.jr, st.wn); draw();
            api.toast(r[0] === 'bad' ? '💥 fsck finds a broken file' : st.jr ? '✅ Journal checked: disk consistent' : '✅ Lucky: nothing half-done');
          };
          lab(); draw();
        },
        code: st => { const seq = WR[st.jr ? 'on' : 'off'];
          return { title: st.jr ? 'Save with a journal (ordered mode)' : 'Save without a journal', lines: seq.map((w, k) => `${k < st.wn ? '<span class="n">✓</span>' : ' '} ${k + 1}. ${w[1]}`).concat(['', st.booted ? `<span class="c">// after reboot: ${outcome(st.jr, st.wn)[1].split(/[.:]/)[0]}</span>` : '<span class="c">// pull the plug at any point</span>']), hl: st.wn < seq.length ? [st.wn] : [] }; },
        panel: st => { const r = st.booted ? outcome(st.jr, st.wn) : null;
          return { title: 'Crash test', rows: [{ k: 'Journal', v: st.jr ? 'on' : 'off' }, { k: 'Writes done', v: `${st.wn} / ${WR[st.jr ? 'on' : 'off'].length}` }, { k: 'Power', v: st.crashed ? 'LOST' : 'on', hl: st.crashed }, { k: 'After reboot', v: r ? (r[0] === 'bad' ? 'CORRUPT' : 'consistent') : '—', hl: !!r }],
            foot: r ? r[1] : 'Without a journal, the disk may reorder writes, so the inode can land before the data. Then the file points at garbage.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Permissions: r, w, x', tag: 'Play',
        body: `<p>Every inode stores <b>9 permission bits</b>: read, write and execute, for three groups of people: the file's <b>owner</b>, its <b>group</b>, and <b>others</b>.</p>
               <p>Flip the bits (just like lesson 1!) and watch who can do what.</p>`,
        note: ['Octal', 'Each group of 3 bits is one digit 0–7: r = 4, w = 2, x = 1. So <code>rwxr-x---</code> is <code>750</code>, and <code>chmod 750 file</code> sets exactly that.'],
        scene(api) {
          const st = api.st;
          const U = [['ada', 'owner', 6], ['bob', 'group: staff', 3], ['eve', 'others', 0]];
          const draw = pop => {
            Iso.reset(34);
            let s = Iso.box(-.5, -.5, -.4, 12.4, 5.4, .4, { cls: 'board' });
            for (let k = 0; k < 9; k++) {
              const g = Math.floor(k / 3), x = (k % 3) * 1.15 + g * 4, on = (st.perm >> (8 - k)) & 1;
              s += Iso.box(x, 0, 0, 1, 1, on ? 1.2 : .45, { cls: 'click' + (on ? ' on' : '') + (pop === k ? ' pop' : ''), id: 'k' + k, extra: Iso.textL(x + .5, 1, on ? .6 : .22, 'rwx'[k % 3], '', on ? 16 : 11) });
            }
            U.forEach(([n, role], g) => {
              const bits = (st.perm >> (6 - g * 3)) & 7, x = g * 4, rw = (bits & 4 ? 'r' : '-') + (bits & 2 ? 'w' : '-') + (bits & 1 ? 'x' : '-');
              s += Iso.box(x, 2.4, 0, 3.3, 1.6, 1.2, { cls: bits & 2 ? 'on' : bits ? '' : 'plain', extra: Iso.textL(x + 1.65, 4, .85, n + ' · ' + role, '', 10) + Iso.textL(x + 1.65, 4, .38, rw, 'big', 17) });
            });
            const o8 = st.perm.toString(8).padStart(3, '0');
            s += Iso.pill(5.4, .5, 1.3, 'chmod ' + o8, 'on', 60);
            paint(api, Iso.svg(s, 30)); api.refresh();
          };
          onClick(api, id => { const k = +id.slice(1); st.perm ^= 1 << (8 - k); draw(k); if (st.perm === 0o777) api.toast('777: everyone can do everything. Usually a bad idea!'); });
          const o = api.overlay(['644', '755', '600', '777'].map(p => `<button class="sbtn" data-p="${p}">${p}</button>`).join(''), 'bottom');
          o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { st.perm = parseInt(b.dataset.p, 8); draw(); });
          draw();
        },
        code: st => { const sym = [...Array(9)].map((_, k) => (st.perm >> (8 - k)) & 1 ? 'rwx'[k % 3] : '-').join(''), o8 = st.perm.toString(8).padStart(3, '0');
          return { title: 'In the shell', lines: [`<span class="k">$</span> chmod <span class="n">${o8}</span> notes.txt`, '<span class="k">$</span> ls -l notes.txt', `-${sym}  1 ada staff 10240 Dec  5 notes.txt`, '', `<span class="c">// ${o8.split('').map((d, g) => ['owner', 'group', 'others'][g] + '=' + d).join('  ')}</span>`], hl: [2] }; },
        panel: st => ({ title: 'Who can do what', rows: [['ada', 'owner', 6], ['bob', 'group', 3], ['eve', 'others', 0]].map(([n, r, sh]) => { const b = (st.perm >> sh) & 7; return { k: n, sub: r, v: (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + (b & 1 ? 'x' : '-'), hl: !!(b & 2) }; }),
          foot: 'The kernel checks these bits inside every <code>open()</code> system call. The superuser, <b>root</b>, skips most of these checks.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>From numbered blocks to named, protected, crash-proof files. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Where is a file\'s name stored?', o: ['In its inode', 'In the directory that contains it', 'In the first data block', 'In the CPU'], a: 1, why: 'A directory maps names to inode numbers; the inode holds everything else.' },
          { q: 'What does a journal protect against?', o: ['Viruses', 'A crash in the middle of a multi-step update', 'Running out of space', 'Fragmentation'], a: 1, why: 'Changes are committed to the journal first, so a crash leaves either the old or the new state.' },
          { q: 'What does <code>chmod 640</code> mean?', o: ['Owner rw, group r, others nothing', 'Everyone can read', 'Owner rwx, others rw', 'Only root can read'], a: 0, why: '6 = 4+2 (rw), 4 = r, 0 = nothing.' },
        ],
        scene(api) { drawDisk(api, { color: i => owner[i] != null ? FILES[owner[i]].c : null, hi: new Set(FILES[2].blocks), path: FILES[2].blocks }); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Blocks', sub: 'what the disk knows', v: '4 KB' }, { k: 'Directories', sub: 'names in a tree', v: '/' }, { k: 'Inode', sub: 'metadata + block list', v: 'ls -i' }, { k: 'Journal', sub: 'commit first', v: 'ext4' }, { k: 'Permissions', sub: 'owner · group · others', v: 'rwx' }],
          foot: 'Next up: <b>compilers</b>, how the code you write becomes machine bytes.' }),
      },
    ],
  }));

  // ---------- fragmentation helpers ----------
  function write(F, n) {
    const free = F.map.map((v, i) => v == null ? i : -1).filter(i => i >= 0);
    if (free.length < n) return null;
    const id = F.next++; free.slice(0, n).forEach(i => F.map[i] = id); F.files.push({ id }); return id;
  }
  function del(F, id) { F.map = F.map.map(v => v === id ? null : v); F.files = F.files.filter(f => f.id !== id); }
  function blocksOf(F, id) { return F.map.map((v, i) => v === id ? i : -1).filter(i => i >= 0); }
  function runs(b) { let r = b.length ? 1 : 0; for (let i = 1; i < b.length; i++) if (b[i] !== b[i - 1] + 1) r++; return r; }
})();
