// Lesson · Address Spaces
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .as-t{fill:var(--ink);font:600 12px var(--sans)} svg .as-b{fill:var(--ink);font:800 14px var(--sans)} svg .as-h{fill:var(--ink);font:800 26px var(--mono)}
    svg .as-s{fill:var(--ink2);font:600 11px var(--mono)} svg .as-m{fill:var(--ink);font:700 12px var(--mono)} svg .as-w{fill:#fff;font:800 12px var(--mono)}
    svg .as-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .as-card.act{stroke:var(--accent);stroke-width:2.5} svg .as-card.bad{stroke:var(--bad);stroke-width:3}
    svg .as-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.5} svg .as-gap{fill:none;stroke:var(--ink3);stroke-dasharray:4 4}
    svg .as-ln{stroke:var(--ink3);stroke-width:2;fill:none} svg .as-ar{stroke:var(--on);stroke-width:3;fill:none;stroke-dasharray:7 5;animation:flow .5s linear infinite}
    svg [data-id]{cursor:pointer} svg [data-id]:hover .as-reg{filter:brightness(1.08)} svg .as-reg.sel{stroke:var(--ink);stroke-width:3}
    svg .as-bit{stroke:var(--panel);stroke-width:1.5} svg .as-pulse{animation:aspulse .5s} @keyframes aspulse{from{opacity:.2}}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const hx = (n, w = 12) => n.toString(16).padStart(w, '0');
  const rnd = n => Math.floor(Math.random() * n);
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const COL = { text: '#4f86e8', rodata: '#7a9fe0', data: '#16a394', heap: '#e08a00', mmap: '#9b6ad6', stack: '#d1497a', kernel: '#6d6c69', vdso: '#a3a09a' };

  // ---------- a process image (bases change with ASLR) ----------
  function layout(aslr = true) {
    const E = aslr ? 0x550000000000 + rnd(2 ** 28) * 4096 : 0x555555554000;
    const H = aslr ? E + 0x5000 + rnd(2 ** 13) * 4096 : E + 0x5000 + 0x1000 * 0x1c;
    const L = aslr ? 0x7f0000000000 + rnd(2 ** 28) * 4096 : 0x7ffff7d8a000;
    const St = aslr ? 0x7ffc00000000 + rnd(2 ** 22) * 4096 : 0x7ffffffff000;
    const V = aslr ? St - 0x21000 - 0x8000 : 0x7ffff7fc1000;
    return { E, H, L, St, V };
  }
  function maps(B) {
    return [
      [B.E, B.E + 0x1000, 'r--p', 'a.out', 'text', 'ELF headers'],
      [B.E + 0x1000, B.E + 0x2000, 'r-xp', 'a.out', 'text', 'code (.text)'],
      [B.E + 0x2000, B.E + 0x3000, 'r--p', 'a.out', 'rodata', 'read-only data'],
      [B.E + 0x4000, B.E + 0x5000, 'rw-p', 'a.out', 'data', '.data + .bss'],
      [B.H, B.H + 0x21000, 'rw-p', '[heap]', 'heap', 'heap (brk)'],
      [B.L, B.L + 0x28000, 'r--p', 'libc.so.6', 'mmap', 'libc'],
      [B.L + 0x28000, B.L + 0x1bd000, 'r-xp', 'libc.so.6', 'mmap', 'libc code'],
      [B.L + 0x219000, B.L + 0x21b000, 'rw-p', 'libc.so.6', 'mmap', 'libc data'],
      [B.V, B.V + 0x2000, 'r-xp', '[vdso]', 'vdso', 'vDSO'],
      [B.St - 0x21000, B.St, 'rw-p', '[stack]', 'stack', 'stack'],
      [0xffffffffff600000, 0xffffffffff601000, '--xp', '[vsyscall]', 'kernel', 'legacy'],
    ];
  }
  const mapLine = m => `${N(hx(m[0]))}-${N(hx(m[1]))} ${m[2]} ${S(m[3])}`;

  // ---------- 1. fork & copy-on-write ----------
  const fk0 = () => ({ forked: false, px: 42, cx: 42, cow: false, out: [], last: 0 });
  function fkSVG(f) {
    let s = '';
    const proc = (x, name, val, show) => {
      s += `<rect class="as-card ${show ? '' : ''}" x="${x}" y="30" width="190" height="230" rx="12" ${show ? '' : 'style="opacity:.35"'}/><text class="as-b" x="${x + 16}" y="54">${name}</text><text class="as-s" x="${x + 16}" y="72">virtual address space</text>`;
      ['stack', 'heap', 'data', 'text'].forEach((r, k) => { const y = 84 + k * 40; s += `<rect class="as-reg" x="${x + 16}" y="${y}" width="158" height="32" rx="6" fill="${COL[r]}" ${show ? '' : 'opacity=".4"'}/><text class="as-w" x="${x + 26}" y="${y + 20}">${r === 'data' ? 'data · x' : r}</text>`; });
      if (show) s += `<text class="as-m" x="${x + 16}" y="${252}">&amp;x = 0x5600c3a04010</text><text class="as-m" x="${x + 164}" y="${184}" text-anchor="end" style="fill:#fff">= ${val}</text>`;
    };
    proc(20, 'Parent (pid 4100)', f.px, true);
    proc(470, 'Child (pid 4101)', f.cx, f.forked);
    s += `<rect class="as-card" x="250" y="60" width="180" height="170" rx="12"/><text class="as-s" x="262" y="80">PHYSICAL RAM</text>`;
    const fr = (y, label, v, on) => s += `<rect class="as-slot" x="262" y="${y}" width="156" height="44" rx="7" ${on ? 'style="stroke:var(--accent);stroke-width:2.5"' : ''}/><text class="as-m" x="272" y="${y + 18}">${label}</text><text class="as-s" x="272" y="${y + 35}">x = ${v}</text>`;
    fr(94, 'frame 0x1a2b3', f.px, true);
    if (f.cow) fr(164, 'frame 0x77e01 (copy)', f.cx, true);
    s += `<path class="as-ln" d="M190 188 C220 188 230 116 262 116" style="stroke:var(--accent);stroke-width:3"/>`;
    if (f.forked) s += f.cow ? `<path class="as-ln" d="M484 188 C450 188 450 186 418 186" style="stroke:var(--accent);stroke-width:3"/>` : `<path class="as-ln" d="M484 188 C450 188 440 116 418 116" style="stroke:var(--accent);stroke-width:3;stroke-dasharray:6 4"/>`;
    if (f.forked && !f.cow) s += `<text class="as-s" x="340" y="152" text-anchor="middle">shared, read-only</text><text class="as-s" x="340" y="166" text-anchor="middle">(copy-on-write)</text>`;
    s += `<rect x="20" y="276" width="640" height="${24 + Math.max(1, f.out.length) * 18}" rx="10" fill="#1d1f24"/>`;
    (f.out.length ? f.out : ['$ ./a.out']).forEach((l, k) => s += `<text class="as-m" x="34" y="${296 + k * 18}" style="fill:#d8d6cf">${l}</text>`);
    return SVG(680, 300 + Math.max(1, f.out.length) * 18 + 10, s);
  }

  // ---------- 2. layout explorer ----------
  const REG = [['kernel', 'kernel space', 'Kernel (off limits)'], ['stack', '[stack]', 'Stack'], ['mmap', 'libc.so.6 …', 'mmap region'], ['heap', '[heap]', 'Heap'], ['data', 'a.out rw-p', '.data / .bss'], ['rodata', 'a.out r--p', '.rodata'], ['text', 'a.out r-xp', '.text (code)']];
  const VARS = [['main', 'int main(void) { … }', 'text'], ['msg', 'const char *m = "hi";', 'rodata'], ['g', 'int g = 5;', 'data'], ['z', 'static int z;', 'data'], ['p', 'int *p = malloc(64);', 'heap'], ['printf', 'printf("%d", g);', 'mmap'], ['loc', 'int local = 7;', 'stack']];
  const INFO = { kernel: ['Kernel', 'top half of every address space; user code faults if it touches it', '0xffff8000… and up'], stack: ['Stack', 'local variables, return addresses; grows DOWN', 'near 0x7ffc…–0x7fff…'], mmap: ['mmap region', 'shared libraries, big mallocs, mapped files; grows down', 'around 0x7f…'], heap: ['Heap', 'malloc() memory; grows UP via brk()', 'just above the program'], data: ['.data / .bss', 'globals: initialised (.data) and zeroed (.bss)', 'rw-p, part of a.out'], rodata: ['.rodata', 'string literals and constants; writing faults', 'r--p, part of a.out'], text: ['.text', 'machine code; executable but not writable', 'r-xp, around 0x55…'] };
  const RY = { kernel: [20, 34], stack: [70, 44], mmap: [150, 56], heap: [250, 44], data: [306, 30], rodata: [340, 30], text: [374, 34] };
  function lySVG(sel) {
    let s = `<text class="as-s" x="40" y="14">HIGH ADDRESSES</text><text class="as-s" x="40" y="428">0x0 (page 0 left unmapped: NULL faults)</text>`;
    s += `<rect class="as-gap" x="40" y="58" width="200" height="8"/><rect class="as-gap" x="40" y="118" width="200" height="28" rx="4"/><rect class="as-gap" x="40" y="210" width="200" height="36" rx="4"/><text class="as-s" x="140" y="136" text-anchor="middle">↓ unused ↓</text><text class="as-s" x="140" y="232" text-anchor="middle">↑ unused ↑</text>`;
    REG.forEach(([k, t]) => { const [y, h] = RY[k]; s += `<g data-id="r-${k}"><rect class="as-reg ${sel === k ? 'sel' : ''}" x="40" y="${y}" width="200" height="${h}" rx="6" fill="${COL[k]}" ${k === 'kernel' ? 'opacity=".75"' : ''}/><text class="as-w" x="52" y="${y + h / 2 + 4}">${t}</text></g>`; });
    s += `<text class="as-s" x="300" y="28">YOUR C PROGRAM (click a line)</text>`;
    VARS.forEach(([id, txt, r], k) => {
      const y = 44 + k * 52, on = sel === r;
      s += `<g data-id="v-${r}"><rect class="as-card ${on ? 'act' : ''}" x="300" y="${y}" width="360" height="40" rx="9"/><rect x="300" y="${y}" width="8" height="40" rx="3" fill="${COL[r]}"/><text class="as-m" x="318" y="${y + 25}">${txt.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text></g>`;
      if (on) { const [ry, rh] = RY[r]; s += `<path class="as-ar" d="M300 ${y + 20} C270 ${y + 20} 270 ${ry + rh / 2} 242 ${ry + rh / 2}"/>`; }
    });
    s += `<text class="as-s" x="300" y="420">Not to scale: the unused gaps are terabytes wide.</text>`;
    return SVG(680, 440, s);
  }

  // ---------- 3. stack & heap growth ----------
  const sh0 = () => ({ frames: [{ n: 'main', sz: 48 }], heap: 0, brk: 0, big: [], log: [], rsp: 0x7ffd5ea10ec0, B: 0x5600c4b8e000, mm: 0x7f3a1c000000, over: false });
  const FN = ['main', 'parse', 'lookup', 'hash', 'cmp', 'walk', 'visit', 'emit', 'recurse'];
  function shSVG(h) {
    const top = 30, bot = 400, x = 60, w = 260;
    let s = `<rect class="as-card" x="${x}" y="${top}" width="${w}" height="${bot - top}" rx="10"/>`;
    s += `<rect x="${x}" y="${top}" width="${w}" height="10" rx="4" fill="${COL.kernel}" opacity=".6"/>`;
    let y = top + 12; s += `<text class="as-s" x="${x}" y="${top - 8}">[stack] top · 0x7ffd5ea11000</text>`;
    h.frames.forEach((f, k) => { const fh = Math.min(30, 170 / Math.max(5, h.frames.length)); s += `<rect class="${k === h.frames.length - 1 ? 'as-pulse' : ''}" x="${x + 10}" y="${y}" width="${w - 20}" height="${fh - 3}" rx="5" fill="${h.over ? 'var(--bad)' : COL.stack}"/>${fh > 16 ? `<text class="as-w" x="${x + 20}" y="${y + fh / 2 + 3}">${f.n}() frame · ${f.sz} B</text>` : ''}`; y += fh; });
    s += `<line x1="${x}" x2="${x + w}" y1="${y}" y2="${y}" stroke="${COL.stack}" stroke-width="2"/><text class="as-m" x="${x + w + 12}" y="${y + 4}" style="fill:${COL.stack}">rsp = 0x${hx(h.rsp)}</text><text class="as-s" x="${x + w / 2}" y="${y + 18}" text-anchor="middle">↓ stack grows down</text>`;
    const mmY = 232;
    s += `<text class="as-s" x="${x + w + 12}" y="${mmY + 24}">mmap region (big mallocs, libs)</text>`;
    h.big.forEach((b, k) => s += `<rect class="as-pulse" x="${x + 10 + k * 84}" y="${mmY}" width="78" height="40" rx="6" fill="${COL.mmap}"/><text class="as-w" x="${x + 49 + k * 84}" y="${mmY + 25}" text-anchor="middle">${b} KB</text>`);
    const hb = bot - 40, hh = Math.min(80, h.brk / 4096 * 0.9);
    s += `<rect x="${x}" y="${bot - 38}" width="${w}" height="38" rx="0" fill="${COL.text}" opacity=".85"/><text class="as-w" x="${x + 12}" y="${bot - 15}">a.out: code + data</text>`;
    if (h.brk) {
      const uh = hh * Math.min(1, h.heap / h.brk);
      s += `<rect x="${x + 10}" y="${hb - hh}" width="${w - 20}" height="${hh}" rx="5" fill="${COL.heap}" opacity=".35"/><rect x="${x + 10}" y="${hb - uh}" width="${w - 20}" height="${uh}" rx="5" fill="${COL.heap}"/>`;
      s += `<line x1="${x}" x2="${x + w}" y1="${hb - hh}" y2="${hb - hh}" stroke="${COL.heap}" stroke-width="2"/><text class="as-m" x="${x + w + 12}" y="${hb - hh + 4}" style="fill:${COL.heap}">brk = 0x${hx(h.B + h.brk)}</text><text class="as-s" x="${x + w / 2}" y="${hb - hh - 6}" text-anchor="middle">↑ heap grows up</text>`;
      s += `<text class="as-s" x="${x + w + 12}" y="${hb - 4}">heap used ${(h.heap / 1024).toFixed(0)} KB of ${(h.brk / 1024).toFixed(0)} KB</text>`;
    } else s += `<text class="as-s" x="${x + w / 2}" y="${hb - 8}" text-anchor="middle">no heap yet (first malloc creates it)</text>`;
    if (h.over) s += `<text class="as-b" x="${x + w + 12}" y="${top + 80}" style="fill:var(--bad)">Stack overflow!</text><text class="as-s" x="${x + w + 12}" y="${top + 98}">hit the 8 MB limit: SIGSEGV</text>`;
    return SVG(680, 480, s);
  }

  // ---------- 4. base & bounds / segmentation ----------
  const PM = 64;   // KB of physical memory
  const BB = { bb: [{ p: 'A', s: '', b: 8, n: 16 }, { p: 'B', s: '', b: 32, n: 12 }, { p: 'C', s: '', b: 52, n: 8 }],
               seg: [{ p: 'A', s: 'code', b: 4, n: 6 }, { p: 'A', s: 'heap', b: 24, n: 4 }, { p: 'A', s: 'stack', b: 44, n: 4 }, { p: 'B', s: 'code', b: 12, n: 4 }, { p: 'B', s: 'heap', b: 32, n: 6 }, { p: 'B', s: 'stack', b: 58, n: 3 }, { p: 'C', s: 'code', b: 18, n: 3 }, { p: 'C', s: 'stack', b: 50, n: 3 }] };
  const PCOL = { A: '#4f86e8', B: '#d1497a', C: '#16a394', D: '#e08a00' };
  const bb0 = mode => ({ mode, blocks: BB[mode].map(b => ({ ...b })), run: 'A', va: 3, msg: '' });
  function holes(blocks) { const sorted = blocks.slice().sort((a, b) => a.b - b.b); const H = []; let at = 0; sorted.forEach(b => { if (b.b > at) H.push([at, b.b - at]); at = Math.max(at, b.b + b.n); }); if (at < PM) H.push([at, PM - at]); return H; }
  function place(blocks, n) { const h = holes(blocks).find(h => h[1] >= n); return h ? h[0] : -1; }
  function bbTranslate(B) {
    const segs = B.blocks.filter(b => b.p === B.run);
    if (B.mode === 'bb') { const g = segs[0]; return B.va < g.n ? { ok: true, pa: g.b + B.va, g } : { ok: false, g, why: `${B.va} KB ≥ bounds ${g.n} KB` }; }
    const segN = B.va >> 2 & 3, nm = ['code', 'heap', '—', 'stack'][segN], g = segs.find(x => x.s === nm), off = B.va & 3;
    if (!g) return { ok: false, why: `no ${nm} segment` };
    return off < g.n ? { ok: true, pa: g.b + off, g } : { ok: false, g, why: `offset ${off} ≥ limit ${g.n}` };
  }
  function bbSVG(B) {
    const x0 = 30, W = 620, kx = k => x0 + W * k / PM;
    let s = `<text class="as-s" x="${x0}" y="24">PHYSICAL MEMORY · 64 KB</text><rect class="as-slot" x="${x0}" y="34" width="${W}" height="60" rx="6"/>`;
    for (let k = 0; k <= PM; k += 8) s += `<text class="as-s" x="${kx(k)}" y="112" text-anchor="middle">${k}K</text>`;
    B.blocks.forEach(b => s += `<g data-id="p-${b.p}"><rect class="as-pulse" x="${kx(b.b) + 1}" y="36" width="${W * b.n / PM - 2}" height="56" rx="5" fill="${PCOL[b.p]}" ${b.p === B.run ? 'stroke="var(--ink)" stroke-width="3"' : 'opacity=".75"'}/><text class="as-w" x="${kx(b.b + b.n / 2)}" y="${b.s ? 60 : 68}" text-anchor="middle">${b.p}</text>${b.s ? `<text class="as-w" x="${kx(b.b + b.n / 2)}" y="78" text-anchor="middle" style="font-size:9.5px">${b.s}</text>` : ''}</g>`);
    const T = bbTranslate(B);
    s += `<rect class="as-card ${T.ok ? 'act' : 'bad'}" x="${x0}" y="132" width="${W}" height="110" rx="12"/>`;
    s += `<text class="as-b" x="${x0 + 16}" y="158">Running: process ${B.run}</text><text class="as-s" x="${x0 + W - 16}" y="158" text-anchor="end">click a process to switch</text>`;
    if (B.mode === 'bb') { const g = T.g; s += `<text class="as-m" x="${x0 + 16}" y="186">base register = ${g.b} KB · bounds register = ${g.n} KB</text>`; }
    else s += `<text class="as-m" x="${x0 + 16}" y="186">virtual ${B.va} KB → segment bits ${(B.va >> 2 & 3).toString(2).padStart(2, '0')} (${['code', 'heap', '—', 'stack'][B.va >> 2 & 3]}), offset ${B.va & 3} KB</text>`;
    s += `<text class="as-b" x="${x0 + 16}" y="222" style="fill:${T.ok ? 'var(--accent)' : 'var(--bad)'}">${T.ok ? `virtual ${B.va} KB → physical ${T.pa} KB` : `virtual ${B.va} KB → FAULT (${T.why}): "segmentation fault"`}</text>`;
    if (T.ok) s += `<path class="as-ar" d="M${kx(T.pa + 0.5)} 132 L${kx(T.pa + 0.5)} 98"/>`;
    const H = holes(B.blocks), free = H.reduce((a, h) => a + h[1], 0), big = Math.max(0, ...H.map(h => h[1]));
    s += `<text class="as-s" x="${x0}" y="270">free: ${free} KB total, largest hole ${big} KB</text>`;
    if (B.msg) s += `<text class="as-b" x="340" y="300" text-anchor="middle" style="fill:${/fail|no room/i.test(B.msg) ? 'var(--bad)' : 'var(--accent)'}">${B.msg}</text>`;
    return SVG(680, 316, s);
  }

  // ---------- 6. canonical addresses ----------
  const canon = v => { const top = v >> 47n; return top === 0n ? 'user' : top === 0x1ffffn ? 'kernel' : 'bad'; };
  function bitsSVG(v) {
    let s = `<text class="as-s" x="20" y="22">64-BIT POINTER · click bits to flip</text>`;
    for (let i = 63; i >= 0; i--) {
      const r = Math.floor((63 - i) / 16), c = (63 - i) % 16, x = 20 + c * 40, y = 34 + r * 46, b = (v >> BigInt(i)) & 1n;
      const fill = i >= 48 ? (b ? '#d1497a' : 'color-mix(in srgb,#d1497a 25%,var(--panel))') : i === 47 ? (b ? '#e08a00' : 'color-mix(in srgb,#e08a00 25%,var(--panel))') : (b ? 'var(--accent)' : 'var(--panel2)');
      s += `<g data-id="b${i}"><rect class="as-bit" x="${x}" y="${y}" width="38" height="32" rx="5" fill="${fill}" stroke="var(--line)"/><text class="as-m" x="${x + 19}" y="${y + 21}" text-anchor="middle" style="fill:${b ? '#fff' : 'var(--ink)'}">${b}</text></g>`;
      if (c === 0) s += `<text class="as-s" x="${x}" y="${y - 2}" style="font-size:9px">${i}</text>`;
    }
    const k = canon(v);
    s += `<text class="as-s" x="20" y="232"><tspan style="fill:#d1497a">■</tspan> bits 63–48 must copy bit 47   <tspan style="fill:#e08a00">■</tspan> bit 47   <tspan style="fill:var(--accent)">■</tspan> bits 46–0 used by paging</text>`;
    s += `<text class="as-h" x="340" y="276" text-anchor="middle" style="font-size:22px">0x${v.toString(16).padStart(16, '0').replace(/(.{4})(?!$)/g, '$1_')}</text>`;
    s += `<text class="as-b" x="340" y="304" text-anchor="middle" style="fill:${k === 'bad' ? 'var(--bad)' : 'var(--accent)'}">${k === 'user' ? 'Canonical: lower half (user space)' : k === 'kernel' ? 'Canonical: upper half (kernel space)' : 'NON-CANONICAL: the CPU raises #GP before any page-table walk'}</text>`;
    // number line
    const y = 336; s += `<rect x="20" y="${y}" width="200" height="22" rx="5" fill="var(--accent)"/><rect x="220" y="${y}" width="240" height="22" fill="none" stroke="var(--bad)" stroke-dasharray="5 4"/><rect x="460" y="${y}" width="200" height="22" rx="5" fill="${COL.kernel}"/>`;
    s += `<text class="as-w" x="120" y="${y + 15}" text-anchor="middle">user · 128 TiB</text><text class="as-s" x="340" y="${y + 15}" text-anchor="middle" style="fill:var(--bad)">non-canonical hole</text><text class="as-w" x="560" y="${y + 15}" text-anchor="middle">kernel · 128 TiB</text>`;
    s += `<text class="as-s" x="20" y="${y + 38}">0x0000000000000000</text><text class="as-s" x="220" y="${y + 38}" text-anchor="middle">0x00007fffffffffff</text><text class="as-s" x="460" y="${y + 38}" text-anchor="middle">0xffff800000000000</text><text class="as-s" x="660" y="${y + 38}" text-anchor="end">0xffff…ffff</text>`;
    const mx = k === 'user' ? 20 + 200 * Number(v) / 2 ** 47 : k === 'kernel' ? 460 + 200 * Number(v - 0xffff800000000000n) / 2 ** 47 : 340;
    s += `<path d="M${mx.toFixed(1)} ${y - 2} l-6 -10 h12z" fill="var(--ink)"/>`;
    return SVG(680, 390, s);
  }

  Course.register({
    id: 'addrspace',
    state: () => ({ fk: fk0(), sel: 'heap', sh: sh0(), bb: bb0('bb'), B: layout(true), aslr: true, runs: [], ptr: 0x00007ffd5ea10ef0n }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Same address, different worlds', tag: 'Story',
        body: `<p>Every process gets its own <b>virtual address space</b>: a private, pretend view of memory from 0 to the top. The kernel and the MMU map it onto real RAM behind its back.</p>
               <p>Call <code>fork()</code>. Parent and child print the <b>same address</b> for <code>x</code>, then the child changes it. Does the parent see 99?</p>`,
        note: ['Copy-on-write', 'After <code>fork</code> both processes share the same physical page, marked read-only. The first write faults, and the kernel quietly gives the writer its own copy. Forking a 1 GB process copies almost nothing.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(fkSVG(st.fk));
          const o = api.overlay(`<button class="sbtn pri" data-a="fork">fork()</button><button class="sbtn" data-a="w">child: x = 99</button><button class="sbtn" data-a="pp">parent: printf</button><button class="sbtn" data-a="cp">child: printf</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, f = st.fk;
            if (a === 'r') st.fk = fk0();
            else if (a === 'fork') { if (!f.forked) { f.forked = true; f.out.push('$ ./a.out', 'fork() returned 4101 in parent, 0 in child'); f.last = 3; } }
            else if (!f.forked) api.toast('Call <b>fork()</b> first');
            else if (a === 'w') { if (!f.cow) { f.cow = true; f.cx = 99; f.out.push('child writes x → page fault → kernel copies the page'); f.last = 6; api.toast('Copy-on-write: the child got <b>its own copy</b>'); } }
            else { const c = a === 'cp'; f.out.push(`[${c ? 'child ' : 'parent'}] &x = 0x5600c3a04010, x = ${c ? f.cx : f.px}`); f.last = c ? 7 : 9; if (!c && f.cow) api.toast('Same address, but the parent still sees <b>42</b>'); }
            if (st.fk.out.length > 5) st.fk.out = st.fk.out.slice(-5);
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'fork.c', lines: [`${K('#include')} &lt;stdio.h&gt;`, `${K('#include')} &lt;unistd.h&gt;`, `${K('#include')} &lt;sys/wait.h&gt;`, `${K('int')} x = ${N(42)};`, `${K('int')} main(${K('void')}) {`, `    pid_t pid = fork();`, `    ${K('if')} (pid == ${N(0)}) {             ${C('// child')}`, `        x = ${N(99)};`, `        printf(${S('"[child ] &amp;x = %p, x = %d\\n"')}, &amp;x, x);`, `    } ${K('else')} { wait(NULL);         ${C('// parent')}`, `        printf(${S('"[parent] &amp;x = %p, x = %d\\n"')}, &amp;x, x);`, '    }', '}'], hl: [(st.fk.last || 2) + 1] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Parent x', sub: '&x = 0x5600c3a04010', v: st.fk.px }, { k: 'Child x', sub: '&x = 0x5600c3a04010', v: st.fk.forked ? st.fk.cx : '–', hl: st.fk.cow }, { k: 'Physical pages for x', v: st.fk.cow ? 2 : 1 }], foot: 'Same virtual address, different physical memory. Background: <a href="../computer/index.html#/vm">Virtual memory</a> in the first course.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The map of a process', tag: 'Play',
        body: `<p>Linux lays out every address space the same way. At the bottom, the program's <b>code</b> and <b>data</b>. Above them the <b>heap</b>, then far up the shared libraries in the <b>mmap region</b>, the <b>stack</b>, and finally the kernel.</p>
               <p>Click a line of C to see where its memory lives. The code panel is the real <code>/proc/self/maps</code> format.</p>`,
        note: ['Try it', 'Run <code>cat /proc/self/maps</code> in a terminal: that is the address space of <code>cat</code> itself. <code>pmap &lt;pid&gt;</code> shows the same with sizes.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(lySVG(st.sel));
          onId(api, id => { st.sel = id.slice(2); draw(); api.refresh(); });
          draw();
        },
        code: st => { const M = maps(st.B); return { title: '$ cat /proc/self/maps (trimmed)', lines: M.map(mapLine), hl: M.map((m, i) => m[4] === st.sel || (st.sel === 'text' && m[4] === 'text') ? i : -1).filter(i => i >= 0) }; },
        panel: st => { const I = INFO[st.sel]; return { title: I[0], rows: [{ k: 'Holds', v: '' }, { k: I[1], v: '' }, { k: 'Where', v: I[2], hl: true }], foot: 'Columns in the real file: address range, permissions (r/w/x, p = private), offset, device, inode, path. Trimmed here to fit.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Stack grows down, heap grows up', tag: 'Play',
        body: `<p>Each function call pushes a <b>stack frame</b> and moves <code>rsp</code> <b>down</b>. <code>malloc</code> grows the heap <b>up</b> by asking the kernel to move the <b>program break</b> with <code>brk()</code>.</p>
               <p>Big allocations (128 KB or more) skip the heap: glibc maps fresh pages with <code>mmap()</code>. Watch the syscalls in the code panel.</p>`,
        note: ['Limits', 'The main stack is limited to <b>8 MB</b> by default (<code>ulimit -s</code>). Infinite recursion hits it and dies with SIGSEGV. Thread stacks are separate mmap regions.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(shSVG(st.sh));
          const log = l => { st.sh.log.push(l); if (st.sh.log.length > 9) st.sh.log.shift(); };
          const o = api.overlay(`<button class="sbtn pri" data-a="call">call f()</button><button class="sbtn" data-a="ret">return</button><button class="sbtn pri" data-a="m1">malloc(24 KB)</button><button class="sbtn" data-a="m2">malloc(256 KB)</button><button class="sbtn" data-a="rec">recurse forever</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, h = st.sh;
            if (a === 'r') st.sh = sh0();
            else if (h.over) return api.toast('The process crashed. Press <b>Reset</b>');
            else if (a === 'call') { if (h.frames.length >= 9) return api.toast('Deep enough: try <b>recurse forever</b>'); const sz = [48, 96, 160, 64, 224][h.frames.length % 5]; h.frames.push({ n: FN[Math.min(h.frames.length, FN.length - 1)], sz }); h.rsp -= sz; log(C(`// call: sub rsp, ${sz}  → rsp = 0x${hx(h.rsp)}`)); }
            else if (a === 'ret') { if (h.frames.length <= 1) return api.toast('main() returning would end the program'); const f = h.frames.pop(); if (f) { h.rsp += f.sz; log(C(`// ret: rsp back to 0x${hx(h.rsp)}`)); } }
            else if (a === 'm1') {
              if (!h.brk) { log(`brk(NULL)                = ${N('0x' + hx(h.B))}`); h.brk = 0x21000; log(`brk(${N('0x' + hx(h.B + h.brk))}) = ${N('0x' + hx(h.B + h.brk))}`); }
              h.heap += 24 * 1024;
              if (h.heap > h.brk) { h.brk = Math.ceil((h.heap + 0x20000) / 4096) * 4096; log(`brk(${N('0x' + hx(h.B + h.brk))}) = ${N('0x' + hx(h.B + h.brk))}  ${C('// heap grows')}`); }
              else log(C('// malloc: fits in current heap, no syscall'));
            }
            else if (a === 'm2') { if (h.big.length >= 3) return api.toast('Enough maps for now'); h.big.push(256); h.mm -= 0x41000; log(`mmap(NULL, 266240, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_ANONYMOUS, -1, 0) = ${N('0x' + hx(h.mm))}`); }
            else if (a === 'rec') { while (h.frames.length < 14) { h.frames.push({ n: 'recurse', sz: 4096 }); } h.over = true; log(`--- SIGSEGV {si_signo=SIGSEGV, si_code=SEGV_MAPERR} ---`); api.toast('<b>Stack overflow</b>: Segmentation fault (core dumped)'); }
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: '$ strace ./a.out (memory calls)', lines: st.sh.log.length ? st.sh.log : [C('// press the buttons…')], hl: st.sh.log.length ? [st.sh.log.length - 1] : [] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Stack frames', v: st.sh.frames.length }, { k: 'rsp', v: '0x' + hx(st.sh.rsp), hl: true }, { k: 'Program break', v: st.sh.brk ? '0x' + hx(st.sh.B + st.sh.brk) : 'not set' }, { k: 'mmap chunks', v: st.sh.big.length }], foot: 'glibc\'s first malloc grows the heap by 132 KB (0x21000) at once, so most later mallocs need no syscall at all.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Before paging: base & bounds, segments', tag: 'Concept',
        body: `<p>Early machines gave each process one contiguous chunk of RAM. The CPU added a <b>base</b> register to every address and checked it against a <b>bounds</b> register. Going past it was a <b>segmentation fault</b>, the name we still use.</p>
               <p><b>Segmentation</b> gave code, heap and stack separate chunks. Both leave awkward holes. Try loading process D.</p>`,
        note: ['External fragmentation', 'There may be 28 KB free in total, but not 14 KB in one piece. Compaction fixes it by copying processes around, which is slow. Paging (next lesson) avoids the problem with fixed-size pieces.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(bbSVG(st.bb));
          onId(api, id => { const p = id.slice(2); if (p === 'D' || st.bb.blocks.some(b => b.p === p)) { st.bb.run = p; st.bb.msg = ''; draw(); api.refresh(); } });
          const o = api.overlay(`<span class="slider">virtual addr <input type="range" min="0" max="17" value="${st.bb.va}" data-v><b>${st.bb.va} KB</b></span><button class="sbtn pri" data-a="load">Load D (${st.bb.mode === 'bb' ? '14 KB' : '6+4+4 KB'})</button><button class="sbtn" data-a="cmp">Compact</button><button class="sbtn ${st.bb.mode === 'bb' ? 'pri' : ''}" data-m="bb">Base &amp; bounds</button><button class="sbtn ${st.bb.mode === 'seg' ? 'pri' : ''}" data-m="seg">Segments</button>`, 'bottom');
          const v = o.querySelector('[data-v]'); v.oninput = () => { st.bb.va = +v.value; v.nextElementSibling.textContent = v.value + ' KB'; st.bb.msg = ''; draw(); api.refresh(); };
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const B = st.bb;
            if (b.dataset.m) { st.bb = bb0(b.dataset.m); st.bb.va = +v.value; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); o.querySelector('[data-a=load]').textContent = 'Load D (' + (st.bb.mode === 'bb' ? '14 KB' : '6+4+4 KB') + ')'; }
            else if (b.dataset.a === 'load') {
              if (B.blocks.some(x => x.p === 'D')) B.msg = 'D is already loaded';
              else { const need = B.mode === 'bb' ? [['', 14]] : [['code', 6], ['heap', 4], ['stack', 4]], trial = B.blocks.slice(); let ok = true;
                for (const [sg, n] of need) { const at = place(trial, n); if (at < 0) { ok = false; break; } trial.push({ p: 'D', s: sg, b: at, n }); }
                if (ok) { B.blocks = trial; B.msg = 'D loaded' + (B.mode === 'seg' ? ': its small segments fit in the holes' : ''); api.toast('Process D <b>fits</b>'); } else { B.msg = 'Load failed: enough free memory, but no hole big enough'; api.toast('<b>External fragmentation</b>'); } }
            }
            else if (b.dataset.a === 'cmp') { let at = 0; B.blocks.sort((a, b) => a.b - b.b).forEach(x => { x.b = at; at += x.n; }); B.msg = 'Compacted: every process copied down, one big hole at the top'; }
            draw(); api.refresh(); });
          draw();
        },
        code: st => { const T = bbTranslate(st.bb); return st.bb.mode === 'bb'
          ? { title: 'What the MMU did (base & bounds)', lines: [`${K('if')} (va &gt;= bounds)`, `    raise_fault();     ${C('// "segmentation fault"')}`, 'pa = base + va;', '', C(`// process ${st.bb.run}: base ${T.g ? T.g.b : '?'} KB, bounds ${T.g ? T.g.n : '?'} KB`)], hl: T.ok ? [2] : [0, 1] }
          : { title: 'What the MMU did (segmentation)', lines: ['seg    = (va &gt;&gt; SEG_SHIFT) &amp; 3;', 'offset = va &amp; OFFSET_MASK;', `${K('if')} (offset &gt;= limit[seg])`, '    raise_fault();', 'pa = base[seg] + offset;', '', C('// x86 still has CS, DS, SS… but 64-bit'), C('// mode sets their bases to 0: unused')], hl: T.ok ? [0, 1, 4] : [2, 3] }; },
        panel: st => { const T = bbTranslate(st.bb), H = holes(st.bb.blocks); return { title: st.bb.mode === 'bb' ? 'Base & bounds' : 'Segmentation', rows: [{ k: 'Running', v: st.bb.run }, { k: 'Virtual', v: st.bb.va + ' KB' }, { k: 'Physical', v: T.ok ? T.pa + ' KB' : 'FAULT', hl: !T.ok }, { k: 'Free / largest hole', v: H.reduce((a, h) => a + h[1], 0) + ' / ' + Math.max(0, ...H.map(h => h[1])) + ' KB' }], foot: 'Base & bounds dates to the 1960s; the Intel 8086 (1978) used segment registers.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'ASLR: a new layout every run', tag: 'Play',
        body: `<p>If the stack and libc sat at the same address every time, an attacker who finds a memory bug knows exactly where to jump. <b>Address space layout randomization</b> shifts each region by a random amount at every <code>exec</code>.</p>
               <p>Run the program again and again. Then switch ASLR off, as <code>setarch -R</code> or gdb do.</p>`,
        note: ['How random?', 'On x86-64 Linux the mmap base (libraries, PIE executables) gets <b>28 random bits</b> by default (<code>vm.mmap_rnd_bits</code>). <code>/proc/sys/kernel/randomize_va_space</code> = 2 means full ASLR.'],
        scene(api) {
          const st = api.st;
          const TARGET = 0x7ffff7dd2d70;   // attacker's hard-coded address for system() in libc (from an ASLR-off run)
          const draw = () => {
            const B = st.B, rows = [['main()', B.E + 0x1149, 'text'], ['heap', B.H + 0x2a0, 'heap'], ['system() in libc', B.L + 0x48d70, 'mmap'], ['stack local', B.St - 0x1ec4, 'stack']];
            let s = `<text class="as-s" x="20" y="24">RUN #${st.runs.length} · ASLR ${st.aslr ? 'ON' : 'OFF'}</text>`;
            rows.forEach(([n, a, k], i) => {
              const y = 40 + i * 54, prev = st.runs.length > 1 ? st.runs[st.runs.length - 2][i] : a, ch = a !== prev;
              s += `<rect class="as-card" x="20" y="${y}" width="640" height="44" rx="10"/><rect x="20" y="${y}" width="8" height="44" rx="3" fill="${COL[k]}"/><text class="as-m" x="40" y="${y + 27}">${n}</text>`;
              s += `<text class="as-m ${ch ? 'as-pulse' : ''}" x="640" y="${y + 28}" text-anchor="end" style="font-size:16px;fill:${ch ? 'var(--on)' : 'var(--ink)'}">0x${hx(a)}</text>`;
            });
            const hit = rows[2][1] === TARGET;
            s += `<rect class="as-card ${hit ? 'bad' : 'act'}" x="20" y="262" width="640" height="70" rx="12"/><text class="as-b" x="36" y="288">Attacker's exploit jumps to 0x${hx(TARGET)}</text>`;
            s += `<text class="as-t" x="36" y="314" style="fill:${hit ? 'var(--bad)' : 'var(--accent)'}">${hit ? 'HIT: system() is right there. With ASLR off the exploit works every time.' : 'MISS: nothing useful there, the program just crashes instead of being hijacked.'}</text>`;
            api.svg(SVG(680, 344, s));
          };
          const run = () => { st.B = layout(st.aslr); const B = st.B; st.runs.push([B.E + 0x1149, B.H + 0x2a0, B.L + 0x48d70, B.St - 0x1ec4]); if (st.runs.length > 20) st.runs.shift(); draw(); api.refresh(); };
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Run ./a.out again</button><button class="sbtn ${st.aslr ? 'pri' : ''}" data-a="aslr">ASLR: ${st.aslr ? 'ON' : 'OFF'}</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'aslr') { st.aslr = !st.aslr; b.textContent = 'ASLR: ' + (st.aslr ? 'ON' : 'OFF'); b.classList.toggle('pri', st.aslr); }
            run(); });
          if (!st.runs.length) run(); else draw();
        },
        code: st => { const M = maps(st.B); return { title: st.aslr ? '/proc/self/maps (this run)' : '$ setarch -R ./a.out  (ASLR off)', lines: M.map(mapLine), hl: [1, 4, 6, 9] }; },
        panel: st => ({ title: 'ASLR', rows: [{ k: 'Mode', v: st.aslr ? 'randomized' : 'fixed', hl: !st.aslr }, { k: 'PIE base', v: '0x' + hx(st.B.E) }, { k: 'libc base', v: '0x' + hx(st.B.L) }, { k: 'Stack top', v: '0x' + hx(st.B.St) }], foot: 'With ASLR off, a PIE program always loads at 0x555555554000: the address you see in gdb.' }),
      },
      // 6 ─────────────────────────────
      {
        title: '48-bit canonical addresses', tag: 'Deep dive',
        body: `<p>Pointers on x86-64 are 64 bits, but with 4-level paging only <b>48</b> are translated. The top 16 bits must be copies of bit 47: a <b>canonical</b> address. That splits the space into a user half at the bottom and a kernel half at the top.</p>
               <p>Flip bits or try the presets. Anything in between faults instantly.</p>`,
        note: ['5-level paging', 'Newer Intel and AMD CPUs support <b>LA57</b>: 57-bit addresses, 128 PiB in total (64 PiB per half). Linux enables it only when a program asks for addresses above 47 bits, so old code that hides tags in the top bits keeps working.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(bitsSVG(st.ptr));
          onId(api, id => { st.ptr ^= 1n << BigInt(+id.slice(1)); draw(); api.refresh(); });
          const P = [['user stack', 0x00007ffd5ea10ef0n], ['top of user', 0x00007fffffffffffn], ['kernel text', 0xffffffff81000000n], ['non-canonical', 0x0000800000000000n]];
          const o = api.overlay(P.map(([n], i) => `<button class="sbtn ${i ? '' : 'pri'}" data-p="${i}">${n}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; st.ptr = P[+b.dataset.p][1]; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); if (canon(st.ptr) === 'bad') api.toast('#GP: <b>general protection fault</b>'); });
          draw();
        },
        code: st => { const k = canon(st.ptr); return { title: 'The rule', lines: [C('// 4-level paging: 48-bit virtual addresses'), `${K('bool')} canonical(uint64_t va) {`, `    int64_t top = (int64_t)va &gt;&gt; ${N(47)};  ${C('// arithmetic shift')}`, `    ${K('return')} top == ${N(0)} || top == ${N(-1)};`, '}', '', C('// user:   0x0000000000000000 – 0x00007fffffffffff'), C('// kernel: 0xffff800000000000 – 0xffffffffffffffff')], hl: k === 'user' ? [6] : k === 'kernel' ? [7] : [2, 3] }; },
        panel: st => { const k = canon(st.ptr); return { title: 'This pointer', rows: [{ k: 'Bits 63–47', v: (st.ptr >> 47n).toString(2).padStart(17, '0') }, { k: 'Verdict', v: k === 'bad' ? 'non-canonical' : 'canonical', hl: k === 'bad' }, { k: 'Half', v: k === 'bad' ? '–' : k }, { k: 'Each half', v: '2^47 B = 128 TiB' }], foot: 'Non-canonical addresses are rejected before the page tables are even consulted.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Each process sees its own virtual address space: code and data at the bottom, heap growing up, libraries and stack high up, kernel on top, all shuffled by ASLR. Next: how <b>page tables</b> make the mapping work. Optional quiz:</p>`,
        quiz: [
          { q: 'After fork(), parent and child print the same &x. Why can their values differ?', o: ['They can\'t, it\'s the same memory', 'Same virtual address, but mapped to different physical pages after a write', 'The child uses a different compiler', 'x is on the stack'], a: 1, why: 'Copy-on-write gives the writer its own physical copy.' },
          { q: 'Which call does glibc use for a 1 MB malloc?', o: ['brk()', 'mmap()', 'fork()', 'read()'], a: 1, why: 'Requests above the mmap threshold (128 KB by default) get their own mapping.' },
          { q: 'What does ASLR change between runs?', o: ['The program\'s code', 'Where code, heap, libraries and stack are placed', 'The size of RAM', 'The page size'], a: 1, why: 'Random base addresses make hard-coded exploit addresses useless.' },
        ],
        scene(api) { api.svg(lySVG('stack')); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Virtual address space', sub: 'one per process', v: 'private' }, { k: 'Layout', sub: '/proc/pid/maps', v: 'text→stack' }, { k: 'Growth', sub: 'brk / mmap / rsp', v: 'heap ↑ stack ↓' }, { k: 'History', sub: 'base & bounds, segments', v: 'fragmentation' }, { k: 'ASLR', sub: 'random bases', v: '28 bits' }, { k: 'Canonical', sub: 'x86-64', v: '48-bit' }], foot: 'Next up: <b>paging & page tables</b>.' }),
      },
    ],
  });
})();
