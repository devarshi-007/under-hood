// Lesson · Values, Variables & Memory
(() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .lkv-t{fill:var(--ink);font:700 13px var(--mono)} svg .lkv-s{fill:var(--ink2);font:700 11px var(--sans);letter-spacing:.1em;text-transform:uppercase}
    svg .lkv-m{fill:var(--ink2);font:600 12px var(--sans)} svg .lkv-big{fill:var(--ink);font:800 16px var(--mono)}
    svg .lkv-frame{fill:var(--panel);stroke:var(--ink3);stroke-width:1.6} svg .lkv-area{fill:color-mix(in srgb,var(--accent) 7%,var(--panel2));stroke:var(--line);stroke-width:1.5}
    svg .lkv-obj rect.o{fill:var(--panel);stroke:var(--ink);stroke-width:2} svg .lkv-obj.dim rect.o{stroke:var(--ink3);stroke-dasharray:5 4;opacity:.55}
    svg .lkv-obj.hot rect.o{stroke:var(--on);stroke-width:3.2} svg .lkv-obj.bad rect.o{stroke:var(--bad);stroke-width:3}
    svg .lkv-cell{fill:var(--panel2);stroke:var(--ink3);stroke-width:1.3} svg .lkv-cell.ref{fill:var(--accent-soft);stroke:var(--accent)} svg .lkv-cell.hot{fill:var(--on);stroke:var(--on)}
    svg .lkv-ct{fill:var(--ink);font:800 14px var(--mono);text-anchor:middle;dominant-baseline:central} svg .lkv-cell.hot+.lkv-ct{fill:#2a1d00}
    svg .lkv-tag rect{fill:var(--accent);stroke:none} svg .lkv-tag text{fill:#fff;font:800 14px var(--mono);text-anchor:middle;dominant-baseline:central}
    svg .lkv-tag.b2 rect{fill:#9b6ad6}
    svg .lkv-box rect{fill:var(--panel);stroke:var(--ink);stroke-width:2.2}
    svg .lkv-arr{fill:none;stroke:var(--accent);stroke-width:2.4} svg .lkv-arr.b2{stroke:#9b6ad6} svg .lkv-arr.dash{stroke-dasharray:6 5}
    svg .lkv-ok{fill:var(--accent);font:800 15px var(--mono)} svg .lkv-no{fill:var(--bad);font:800 15px var(--mono)}
    .lkv-pg{width:min(96%,880px);max-height:100%;overflow:auto;padding:10px 4px 70px;margin:auto}
    .lkv-card{border:1.5px solid var(--line);background:var(--panel);border-radius:12px;padding:10px 14px;margin-bottom:10px}
    .lkv-card h5{margin:0 0 4px;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
    .lkv-card .v{font:800 20px var(--mono);word-break:break-all} .lkv-card.hot{border-color:var(--on);background:var(--on-soft)} .lkv-card .m{font-size:12.5px;color:var(--ink2);margin-top:2px}
    .lkv-bits{display:flex;flex-wrap:wrap;gap:2px;margin-top:6px} .lkv-bits i{width:14px;height:20px;border-radius:3px;background:var(--panel2);border:1px solid var(--line);font:700 11px/18px var(--mono);text-align:center;font-style:normal}
    .lkv-bits i.one{background:var(--accent);color:#fff;border-color:var(--accent)} .lkv-bits i.sign{outline:2px solid var(--on)} .lkv-bits i.gap{margin-right:6px}
    .lkv-tab{width:100%;border-collapse:collapse;font-size:13px} .lkv-tab td,.lkv-tab th{padding:6px 8px;border-top:1px solid var(--line);text-align:left;vertical-align:top}
    .lkv-tab th{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink2);border-top:0} .lkv-tab tr[data-id]{cursor:pointer} .lkv-tab tr[data-id]:hover td{background:var(--panel2)} .lkv-tab tr.sel td{background:var(--accent-soft)}
    .lkv-tab code{font-size:12px} .lkv-line{height:30px;position:relative;margin:6px 8px 4px;background:linear-gradient(90deg,var(--panel2),var(--panel2));border-radius:6px;border:1px solid var(--line)}
    .lkv-line .cache{position:absolute;top:0;bottom:0;background:var(--accent-soft);border-left:2px solid var(--accent);border-right:2px solid var(--accent)} .lkv-line .pin{position:absolute;top:-6px;bottom:-6px;width:3px;background:var(--on)}`;
  document.head.appendChild(css);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs><marker id="lkvA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--accent)"/></marker><marker id="lkvB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#9b6ad6"/></marker></defs>${s}</svg>`;
  const arrow = (x1, y1, x2, y2, cls = '') => { const m = (x1 + x2) / 2; return `<path class="lkv-arr ${cls}" d="M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}" marker-end="url(#${cls.includes('b2') ? 'lkvB' : 'lkvA'})"/>`; };
  const tag = (x, y, t, cls = '') => { const w = t.length * 9.5 + 22; return `<g class="lkv-tag ${cls}"><rect x="${x}" y="${y - 15}" width="${w}" height="30" rx="8"/><text x="${x + w / 2}" y="${y}">${esc(t)}</text></g>`; };
  const tagW = t => t.length * 9.5 + 22;
  // list object drawn horizontally; returns svg and its geometry
  const listObj = (x, y, items, o = {}) => {
    const cw = o.cw || 34, h = 32, w = Math.max(1, items.length) * cw + 14; let s = `<g class="lkv-obj ${o.cls || ''}"><rect class="o" x="${x}" y="${y}" width="${w}" height="${h + 14}" rx="9"/>`;
    items.forEach((v, i) => { const hot = o.hotIdx === i; s += `<rect class="lkv-cell ${hot ? 'hot' : ''}" x="${x + 7 + i * cw}" y="${y + 7}" width="${cw - 4}" height="${h}" rx="5"/><text class="lkv-ct" x="${x + 7 + i * cw + (cw - 4) / 2}" y="${y + 7 + h / 2}">${v}</text>`; });
    if (!items.length) s += `<text class="lkv-m" x="${x + 12}" y="${y + 30}">empty</text>`;
    return { s: s + `</g>`, w, h: h + 14 };
  };
  const repr = v => Array.isArray(v) ? '[' + v.map(repr).join(', ') + ']' : String(v);

  // ---------- 1. box vs label ----------
  const L1 = ['a = [1, 2]', 'b = a', 'b.append(3)', 'print(a)'];
  function boxLabelSVG(st) {
    const k = st.k1, label = st.m1 === 'label'; let s = '';
    const A = k >= 3 ? [1, 2, 3] : [1, 2];
    s += `<text class="lkv-s" x="24" y="26">${label ? 'names are labels pointing at objects' : 'every variable is its own box that holds a value'}</text>`;
    if (label) {
      if (k >= 1) { const L = listObj(380, 80, A, { hotIdx: k === 3 ? 2 : -1 }); s += L.s; s += tag(40, 100, 'a'); s += arrow(40 + tagW('a'), 100, 378, 100 + 8); }
      if (k >= 2) { s += tag(40, 170, 'b', 'b2'); s += arrow(40 + tagW('b'), 170, 380 + 20, 80 + 46 + 3, 'b2'); }
      if (k >= 1) s += `<text class="lkv-m" x="380" y="150">one list object, ${k >= 2 ? 'two names' : 'one name'}</text>`;
    } else {
      const bx = (y, name, items, cls) => { const w = Math.max(items.length, 2) * 34 + 24; return `<g class="lkv-box"><rect x="130" y="${y}" width="${w}" height="56" rx="10"/></g><text class="lkv-big" x="40" y="${y + 33}">${name}</text>` + items.map((v, i) => `<rect class="lkv-cell ${cls && i === items.length - 1 ? 'hot' : ''}" x="${142 + i * 34}" y="${y + 12}" width="30" height="32" rx="5"/><text class="lkv-ct" x="${157 + i * 34}" y="${y + 28}">${v}</text>`).join(''); };
      if (k >= 1) s += bx(60, 'a', k >= 3 ? [1, 2] : [1, 2]);
      if (k >= 2) s += bx(150, 'b', k >= 3 ? [1, 2, 3] : [1, 2], k >= 3);
      if (k >= 2) s += `<text class="lkv-m" x="350" y="183">b = a copied the contents into b's own box</text>`;
    }
    if (k >= 4) s += `<text class="lkv-big" x="24" y="290" style="fill:${label ? 'var(--accent)' : 'var(--ink)'}">print(a)  →  ${repr(label ? [1, 2, 3] : [1, 2])}</text>`;
    return SVG(700, 320, s);
  }

  // ---------- 2. stack vs heap ----------
  const L2 = ['function main() {', '  let n = 3;', '  let name = "Ada";', '  let list = [1, 2];', '  let alias = list;', '  list.push(3);', '}   // main returns', '// ...later: garbage collector runs'];
  function memAt(k) {      // k = number of source events done (0..7)
    const slots = [], heap = {};
    if (k >= 2) slots.push({ n: 'n', v: 3 });
    if (k >= 3) { slots.push({ n: 'name', r: 'h1' }); heap.h1 = { t: 'str', items: ['"Ada"'] }; }
    if (k >= 4) { slots.push({ n: 'list', r: 'h2' }); heap.h2 = { t: 'arr', items: [1, 2] }; }
    if (k >= 5) slots.push({ n: 'alias', r: 'h2' });
    if (k >= 6) heap.h2.items = [1, 2, 3];
    const frames = k >= 1 && k < 7 ? [{ n: 'main', slots }] : [];
    if (k >= 8) { delete heap.h1; delete heap.h2; }
    const live = new Set(); frames.forEach(f => f.slots.forEach(s => s.r && live.add(s.r)));
    return { frames, heap, live };
  }
  function stackHeapSVG(st) {
    const k = st.k2, M = memAt(k); let s = '';
    s += `<rect class="lkv-area" x="14" y="14" width="290" height="300" rx="14"/><text class="lkv-s" x="30" y="38">stack · fast, automatic, LIFO</text>`;
    s += `<rect class="lkv-area" x="396" y="14" width="290" height="300" rx="14"/><text class="lkv-s" x="412" y="38">heap · flexible, shared, collected</text>`;
    const yy = {}; let hy = 60;
    Object.entries(M.heap).forEach(([id, o]) => { yy[id] = hy; hy += 90; });
    M.frames.forEach(f => {
      const h = 48 + f.slots.length * 40; s += `<rect class="lkv-frame" x="34" y="${300 - h - 4}" width="250" height="${h}" rx="9"/><text class="lkv-t" x="48" y="${300 - h + 20}">${f.n}()  frame</text>`;
      f.slots.forEach((sl, i) => { const y = 300 - h + 32 + i * 40;
        s += `<rect class="lkv-cell ${sl.r ? 'ref' : ''}" x="48" y="${y}" width="222" height="32" rx="6"/><text class="lkv-t" x="58" y="${y + 17}" style="dominant-baseline:central">${sl.n}</text><text class="lkv-ct" x="${sl.r ? 246 : 200}" y="${y + 17}" style="text-anchor:${sl.r ? 'middle' : 'start'}">${sl.r ? '●' : sl.v}</text>`;
        if (sl.r) s += arrow(256, y + 16, 436 - 28, yy[sl.r] + 28, sl.r === 'h2' ? '' : 'b2');
      });
    });
    if (!M.frames.length) s += `<text class="lkv-m" x="48" y="290">(no frames: main has returned)</text>`;
    Object.entries(M.heap).forEach(([id, o]) => {
      const dim = !M.live.has(id), L = listObj(436, yy[id], o.items.map(v => v), { cls: dim ? 'dim' : '', cw: o.t === 'str' ? 64 : 34, hotIdx: k === 6 && id === 'h2' ? 2 : -1 });
      s += L.s + `<text class="lkv-m" x="436" y="${yy[id] + 64}">${o.t === 'str' ? 'string "Ada"' : 'array'}${dim ? ' · unreachable: garbage' : ''}</text>`;
    });
    if (k === 0) s += `<text class="lkv-m" x="320" y="170" text-anchor="middle" style="opacity:.0">.</text>`;
    return SVG(700, 330, s);
  }

  // ---------- 3. copies ----------
  function copyModel(kind, mut) {
    const nodes = { A: { items: [1, 2].map((_, i) => 'I' + (i + 1)), outer: 1 }, I1: { items: [1] }, I2: { items: [2] } };
    let b = null;
    if (kind === 'alias') b = 'A';
    else if (kind === 'shallow') { nodes.B = { items: ['I1', 'I2'], outer: 1 }; b = 'B'; }
    else if (kind === 'deep') { nodes.I1d = { items: [1] }; nodes.I2d = { items: [2] }; nodes.B = { items: ['I1d', 'I2d'], outer: 1 }; b = 'B'; }
    let hot = null;
    if (b && mut === 'inner') { const n = nodes[nodes[b].items[0]]; n.items.push(9); hot = nodes[b].items[0]; }
    if (b && mut === 'outer') { nodes.I3 = { items: [3] }; nodes[b].items.push('I3'); hot = 'I3'; }
    const rp = id => repr(nodes[id].items.map(x => typeof x === 'string' ? nodes[x].items : x));
    return { nodes, b, hot, a: rp('A'), bs: b ? rp(b) : null, sameOuter: b === 'A', sameInner: b ? nodes[b].items[0] === nodes.A.items[0] : false };
  }
  function copySVG(st) {
    const M = copyModel(st.kind, st.mut); let s = '';
    const Y = { A: 24, B: 190 }, cellH = 32, ix = 440;
    const cy = (o, i) => Y[o] + 8 + i * cellH + 14;
    const IY = { I1: 24, I2: 84, I1d: 190, I2d: 250 };
    const owner = M.b === 'A' ? 'A' : 'B';
    IY.I3 = owner === 'A' ? 146 : 266;
    Object.keys(M.nodes).forEach(id => { if (M.nodes[id].outer) {
      const n = M.nodes[id], h = n.items.length * cellH + 16;
      s += `<g class="lkv-obj"><rect class="o" x="190" y="${Y[id]}" width="76" height="${h}" rx="9"/>` + n.items.map((_, i) => `<rect class="lkv-cell ref" x="198" y="${Y[id] + 8 + i * cellH}" width="60" height="${cellH - 4}" rx="5"/><text class="lkv-ct" x="228" y="${cy(id, i) - 2}">[${i}] ●</text>`).join('') + `</g>`;
      n.items.forEach((t, i) => { s += arrow(258, cy(id, i) - 2, ix - 2, IY[t] + 20, id === 'A' ? '' : 'b2'); });
    } });
    Object.keys(M.nodes).filter(id => !M.nodes[id].outer).forEach(id => { const n = M.nodes[id], L = listObj(ix, IY[id], n.items, { hotIdx: M.hot === id ? n.items.length - 1 : -1 }); s += L.s; });
    s += tag(40, cy('A', 0), 'a');
    s += arrow(40 + tagW('a'), cy('A', 0) - 2, 188, cy('A', 0) - 2);
    if (M.b) { s += tag(40, 232, 'b', 'b2'); s += arrow(40 + tagW('b'), 232, 188, M.b === 'A' ? cy('A', 1) + 8 : cy('B', 0), 'b2'); }
    s += `<text class="lkv-s" x="190" y="14">outer lists</text><text class="lkv-s" x="${ix}" y="14">inner lists</text>`;
    return SVG(700, 330, s);
  }
  const COPYCODE = {
    null: [`a = [[1], [2]]`], alias: [`a = [[1], [2]]`, `b = a`], shallow: [`a = [[1], [2]]`, `b = a.copy()          ${C('# or list(a), a[:]')}`], deep: [`${K('import')} copy`, `a = [[1], [2]]`, `b = copy.deepcopy(a)`],
  };
  const COPYJS = { alias: 'const b = a;', shallow: 'const b = [...a];   // or a.slice()', deep: 'const b = structuredClone(a);' };

  // ---------- 4. integers ----------
  const WID = { 8: ['byte', 'int8_t'], 16: ['short', 'int16_t'], 32: ['int', 'int32_t'], 64: ['long', 'int64_t'] };
  const maxOf = w => (1n << BigInt(w - 1)) - 1n;
  function intHTML(st) {
    const w = st.w, v = st.v, wr = BigInt.asIntN(w, v), un = BigInt.asUintN(w, v), over = wr !== v;
    const bits = un.toString(2).padStart(w, '0');
    const js = BigInt(Number(v));
    return `<div class="lkv-card ${over ? '' : ''}"><h5>Python int · unbounded</h5><div class="v">${v.toString()}</div><div class="m">grows into as many 30-bit digits as it needs; exact until memory runs out</div></div>
      <div class="lkv-card ${over ? 'hot' : ''}"><h5>${w}-bit signed · Java ${WID[w][0]} · C ${WID[w][1]} · Rust i${w}</h5><div class="v">${wr.toString()}</div>
      <div class="m">${over ? 'wrapped around: the true value does not fit in ' + w + ' bits (two\'s complement)' : 'fits in ' + w + ' bits'}</div>
      <div class="lkv-bits">${[...bits].map((b, i) => `<i class="${b === '1' ? 'one' : ''} ${i === 0 ? 'sign' : ''} ${(i + 1) % 8 === 0 && i < w - 1 ? 'gap' : ''}">${b}</i>`).join('')}</div></div>
      <div class="lkv-card ${js !== v ? 'hot' : ''}"><h5>JavaScript Number · a 64-bit double</h5><div class="v">${js.toString()}</div><div class="m">${js !== v ? 'not exactly representable: nearest double stored. Integers are exact only up to 2^53 − 1 = 9007199254740991' : 'exact (integers up to 2^53 − 1 are safe)'}</div></div>`;
  }

  // ---------- 5. passing arguments ----------
  function callSim(mode, k) {
    const o = { 1: [0] }; let a = 1, p = null, nid = 1, popped = false, out = null;
    if (k >= 1) { if (mode === 'val') { o[2] = [0]; p = 2; } else if (mode === 'ref') p = 'alias'; else p = 1; }
    if (k >= 2) { const t = mode === 'val' ? 2 : 1; o[t] = [...o[t], 1]; }
    if (k >= 3) { if (mode === 'val') { o[3] = [9]; p = 3; } else if (mode === 'ref') o[1] = [9]; else { o[4] = [9]; p = 4; } }
    if (k >= 4) { popped = true; p = null; out = o[a]; }
    return { o, a, p, popped, out };
  }
  const MODES = { val: ['By value', 'C++ f(vector<int> p): the whole argument is copied'], ref: ['By reference', 'C++ f(vector<int>& p): p is another name for the caller\'s variable'], share: ['By sharing', 'Python, Java, JavaScript: the reference is copied, the object is not'] };
  function callSVG(st) {
    const k = st.k5, M = callSim(st.mode, k); let s = '';
    s += `<rect class="lkv-area" x="14" y="14" width="260" height="300" rx="14"/><text class="lkv-s" x="30" y="38">stack</text><rect class="lkv-area" x="396" y="14" width="290" height="300" rx="14"/><text class="lkv-s" x="412" y="38">heap</text>`;
    const oy = {}; let y = 60; Object.keys(M.o).forEach(id => { oy[id] = y; y += 80; });
    s += `<rect class="lkv-frame" x="30" y="236" width="228" height="68" rx="9"/><text class="lkv-t" x="44" y="256">caller · a</text><rect class="lkv-cell ref" x="44" y="266" width="200" height="30" rx="6"/><text class="lkv-ct" x="144" y="281">a ●</text>`;
    s += arrow(244, 281, 436 - 28, oy[M.a] + 28);
    if (k >= 1 && !M.popped) {
      s += `<rect class="lkv-frame" x="30" y="132" width="228" height="76" rx="9"/><text class="lkv-t" x="44" y="152">f(p)  callee</text>`;
      if (M.p === 'alias') s += `<rect class="lkv-cell" x="44" y="162" width="200" height="30" rx="6" style="stroke-dasharray:4 3"/><text class="lkv-t" x="144" y="177" text-anchor="middle" style="dominant-baseline:central">p ≡ a  (same variable)</text>`;
      else { s += `<rect class="lkv-cell ref" x="44" y="162" width="200" height="30" rx="6"/><text class="lkv-ct" x="144" y="177">p ●</text>`; s += arrow(244, 177, 436 - 28, oy[M.p] + 28, 'b2'); }
    }
    Object.keys(M.o).forEach(id => { const reach = id == M.a || id == M.p; const L = listObj(436, oy[id], M.o[id], { cls: reach ? '' : 'dim', hotIdx: (k === 2 || k === 3) && reach ? M.o[id].length - 1 : -1 }); s += L.s; if (!reach) s += `<text class="lkv-m" x="436" y="${oy[id] + 64}">garbage</text>`; });
    if (M.out) s += `<text class="lkv-big" x="410" y="300" style="fill:var(--accent)">print(a)  →  ${repr(M.out)}</text>`;
    return SVG(700, 330, s);
  }
  const L5 = ['def f(p):', '    p.append(1)', '    p = [9]', 'a = [0]', 'f(a)', 'print(a)'];

  // ---------- 6. is vs == ----------
  const ISROWS = [
    ['a = int("256"); b = int("256")', 'a is b', 'True', 'Both names get the cached object for 256.'],
    ['a = int("257"); b = int("257")', 'a is b', 'False', 'Outside -5..256 every int() call makes a fresh object.'],
    ['s1 = "hello"; s2 = "hel" + "lo"', 's1 is s2', 'True', 'The compiler folds "hel" + "lo" into the constant "hello", and equal constants in one code object share one string.'],
    ['s3 = "".join(["hel", "lo"])', 's1 is s3  /  s1 == s3', 'False  /  True', 'Built at run time: a new string object with equal contents.'],
    ['sys.intern(s3) is s1', 'sys.intern(s3) is s1', 'True', 'sys.intern returns the one canonical copy from the interpreter\'s string table.'],
    ['a = 257; b = 257   (one script)', 'a is b', 'True', 'Equal constants in the same compiled code object are stored once. Same text, different answer from int(): an implementation detail.'],
  ];
  const isCached = n => n >= -5 && n <= 256;

  Course.register({
    id: 'values',
    state: () => ({ k1: 0, m1: 'label', k2: 0, kind: null, mut: null, w: 32, v: maxOf(32) - 1n, d: -1, k5: 0, mode: 'share', n6: 100, row: 0 }),
    steps: [
      // 1 ─────────────────
      {
        title: 'A variable: box or label?', tag: 'Concept',
        body: `<p>There are two mental models. In the <b>box</b> model a variable <b>holds</b> a value, and <code>b = a</code> copies it. In the <b>label</b> model a name is stuck onto an object, and <code>b = a</code> sticks a second label on the <b>same</b> object.</p><p>Step through the same four lines in both models and compare the last output.</p>`,
        note: ['Which languages?', 'Python and JavaScript objects work like labels. C structs and plain <code>int</code> variables work like boxes. Real Python prints <code>[1, 2, 3]</code> for these lines, and so does the same code in JavaScript (<code>push</code> instead of <code>append</code>).'],
        scene(api) {
          const st = api.st, draw = () => api.svg(boxLabelSVG(st));
          const o = api.overlay(`<button class="sbtn ${st.m1 === 'label' ? 'pri' : ''}" data-m="label">Label (Python, JS)</button><button class="sbtn ${st.m1 === 'box' ? 'pri' : ''}" data-m="box">Box (C-like)</button><button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Run next line ▶</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m) { st.m1 = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            else if (b.dataset.a === 'n') st.k1 = Math.min(4, st.k1 + 1); else if (b.dataset.a === 'b') st.k1 = Math.max(0, st.k1 - 1); else st.k1 = 0;
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Python', lines: L1.map(esc), hl: st.k1 > 0 ? [st.k1 - 1] : [] }),
        panel: st => ({ title: st.m1 === 'label' ? 'Label model' : 'Box model', rows: [{ k: 'Lines run', v: st.k1 + ' / 4' }, { k: 'Objects in memory', v: st.m1 === 'label' ? (st.k1 ? 1 : 0) : (st.k1 >= 2 ? '2 copies' : st.k1) }, { k: 'Does b = a share?', v: st.m1 === 'label' ? 'yes, one object' : 'no, a copy', hl: st.k1 >= 2 }], foot: st.k1 >= 4 ? (st.m1 === 'label' ? 'Changing the object through <b>b</b> is visible through <b>a</b>.' : 'b was a separate copy, so a never changed.') : '' }),
      },
      // 2 ─────────────────
      {
        title: 'Stack and heap', tag: 'Play',
        body: `<p>Memory has two regions. The <b>stack</b> holds one frame per running function with its small values and references. The <b>heap</b> holds objects that must outlive a call or be shared.</p><p>Run the lines of <code>main</code>. Small values live in the frame; <code>name</code> and <code>list</code> hold <b>arrows</b> to objects.</p>`,
        note: ['A conceptual model', 'This is the mental model, not every engine\'s layout. CPython puts <b>every</b> object, even the int 3, on the heap. V8 stores small integers inline as tagged values and optimising compilers may keep objects on the stack or in registers.'],
        scene(api) {
          const st = api.st, draw = () => api.svg(stackHeapSVG(st));
          const o = api.overlay(`<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'n') st.k2 = Math.min(8, st.k2 + 1); else if (b.dataset.a === 'b') st.k2 = Math.max(0, st.k2 - 1); else st.k2 = 0;
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'JavaScript', lines: L2.map(esc), hl: st.k2 > 0 ? [Math.min(7, st.k2 - 1)] : [] }),
        panel: st => { const M = memAt(st.k2); const n = Object.keys(M.heap).length, g = Object.keys(M.heap).filter(i => !M.live.has(i)).length; return { title: 'Memory right now', rows: [{ k: 'Stack frames', v: M.frames.length }, { k: 'Stack slots', v: M.frames.reduce((a, f) => a + f.slots.length, 0) }, { k: 'Heap objects', v: n }, { k: 'Unreachable', v: g, hl: g > 0 }], foot: g ? 'No frame points at these objects any more. The garbage collector may now free them (see the GC lesson).' : '' }; },
      },
      // 3 ─────────────────
      {
        title: 'Copies: alias, shallow, deep', tag: 'Play',
        body: `<p>Pick how to make <code>b</code> from a nested list <code>a</code>, then mutate. An <b>alias</b> shares everything. A <b>shallow copy</b> makes a new outer list but shares the inner lists. A <b>deep copy</b> duplicates the whole structure.</p>`,
        note: ['JavaScript twins', '<code>[...a]</code> and <code>a.slice()</code> are shallow, <code>structuredClone(a)</code> is deep. Python: <code>a.copy()</code> shallow, <code>copy.deepcopy(a)</code> deep. Every output shown here matches real runs of both.'],
        scene(api) {
          const st = api.st, draw = () => api.svg(copySVG(st));
          const o = api.overlay(`<button class="sbtn ${st.kind === 'alias' ? 'pri' : ''}" data-k="alias">b = a</button><button class="sbtn ${st.kind === 'shallow' ? 'pri' : ''}" data-k="shallow">b = a.copy()</button><button class="sbtn ${st.kind === 'deep' ? 'pri' : ''}" data-k="deep">b = deepcopy(a)</button><span style="width:14px"></span><button class="sbtn ${st.mut === 'inner' ? 'pri' : ''}" data-u="inner">b[0].append(9)</button><button class="sbtn ${st.mut === 'outer' ? 'pri' : ''}" data-u="outer">b.append([3])</button><button class="sbtn" data-u="none">undo mutation</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.k) { st.kind = b.dataset.k; st.mut = null; } else if (st.kind) st.mut = b.dataset.u === 'none' ? null : b.dataset.u; else return api.toast('Make <b>b</b> first');
            o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x.dataset.k === st.kind)); o.querySelectorAll('[data-u]').forEach(x => x.classList.toggle('pri', x.dataset.u === st.mut));
            draw(); api.refresh(); });
          draw();
        },
        code: st => { const lines = [...COPYCODE[st.kind]]; const hl = [lines.length - 1]; if (st.mut === 'inner') lines.push('b[0].append(9)'); if (st.mut === 'outer') lines.push('b.append([3])'); if (st.mut) hl[0] = lines.length - 1; lines.push('print(a, b)'); if (st.kind) lines.push('', C('// JavaScript: ') + esc(COPYJS[st.kind])); return { title: 'Python', lines, hl }; },
        panel: st => { const M = copyModel(st.kind, st.mut); return { title: 'After running', rows: [{ k: 'print(a)', v: M.a }, { k: 'print(b)', v: M.bs || '(b not made yet)', hl: !!st.mut }, { k: 'a is b', v: M.b ? (M.sameOuter ? 'True' : 'False') : '-' }, { k: 'a[0] is b[0]', v: M.b ? (M.sameInner ? 'True' : 'False') : '-', hl: M.b && M.sameInner && !M.sameOuter }], foot: st.kind === 'shallow' && st.mut === 'inner' ? 'The classic surprise: the outer list is separate, but the inner list is shared.' : '' }; },
      },
      // 4 ─────────────────
      {
        title: 'Integers: unbounded or wrapped', tag: 'Play',
        body: `<p>Python integers grow as needed. Java, C and Rust integers have a <b>fixed width</b>, so arithmetic that leaves the range wraps around. Pick a width and slide the value across the maximum.</p>`,
        note: ['Not the same everywhere', 'Java defines the wrap. In C, signed overflow is <b>undefined behaviour</b> (unsigned wraps). Rust panics in debug builds and wraps in release unless you use <code>checked_</code> or <code>wrapping_</code> methods. JavaScript numbers are doubles, which is why <code>9007199254740993n</code> needs BigInt.'],
        scene(api) {
          const st = api.st, root = () => api.stage.firstChild;
          const draw = () => { api.stage.innerHTML = `<div class="lkv-pg">${intHTML(st)}</div>`; };
          const o = api.overlay(`${[8, 16, 32, 64].map(w => `<button class="sbtn ${st.w === w ? 'pri' : ''}" data-w="${w}">${w}-bit</button>`).join('')}<span class="slider">max + <input type="range" min="-4" max="4" value="${st.d}" data-d><b>${st.d}</b></span><button class="sbtn" data-a="inc">+1</button><button class="sbtn" data-a="dbl">× 2</button>`, 'bottom');
          const sync = () => { o.querySelector('[data-d]').value = st.d; o.querySelector('[data-d]').nextElementSibling.textContent = st.d; };
          o.addEventListener('input', e => { if (e.target.dataset.d === undefined) return; st.d = +e.target.value; st.v = maxOf(st.w) + BigInt(st.d); sync(); draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.w) { st.w = +b.dataset.w; st.v = maxOf(st.w) + BigInt(st.d); o.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('pri', x === b)); }
            else if (b.dataset.a === 'inc') st.v += 1n; else st.v *= 2n;
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'The same line in three languages', lines: [`${C('# Python: never overflows')}`, `x = ${N(String(maxOf(st.w)))}`, `x + ${N(1)}   ${C('# ' + (maxOf(st.w) + 1n))}`, '', `${C('// Java: wraps')}`, `${K(WID[st.w][0])} x = ${st.w === 64 ? N(maxOf(st.w) + 'L') : N(String(maxOf(st.w)))};`, `x++;   ${C('// ' + BigInt.asIntN(st.w, maxOf(st.w) + 1n))}`], hl: [2, 6] }),
        panel: st => { const wr = BigInt.asIntN(st.w, st.v); return { title: 'Value now', rows: [{ k: 'True value', v: st.v.toString().length > 14 ? st.v.toString().slice(0, 12) + '…' : st.v.toString() }, { k: st.w + '-bit result', v: wr.toString().length > 14 ? wr.toString().slice(0, 12) + '…' : wr.toString(), hl: wr !== st.v }, { k: 'Range', v: '−2^' + (st.w - 1) + ' .. 2^' + (st.w - 1) + ' − 1' }] }; },
      },
      // 5 ─────────────────
      {
        title: 'Passing arguments', tag: 'Concept',
        body: `<p>When you call <code>f(a)</code>, what does the function receive? Three real answers: a <b>copy of the value</b>, an <b>alias of the variable</b>, or a <b>copy of the reference</b> (sometimes called call by sharing). Run the same function in each mode.</p><p>The function mutates, then rebinds, then returns.</p>`,
        note: ['Python and Java', 'Python is not pass by reference: <code>p = [9]</code> only rebinds the local name. Java is always pass by value, where the value of an object variable is a reference. C is strictly by value (pointers are copied). C++ and C# <code>ref</code> give true references.'],
        scene(api) {
          const st = api.st, draw = () => api.svg(callSVG(st));
          const o = api.overlay(Object.keys(MODES).map(m => `<button class="sbtn ${st.mode === m ? 'pri' : ''}" data-m="${m}">${MODES[m][0]}</button>`).join('') + `<button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m) { st.mode = b.dataset.m; st.k5 = Math.min(st.k5, 4); o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            else if (b.dataset.a === 'n') st.k5 = Math.min(4, st.k5 + 1); else if (b.dataset.a === 'b') st.k5 = Math.max(0, st.k5 - 1); else st.k5 = 0;
            draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Python (the by-sharing run)', lines: L5.map(esc), hl: [[3], [4, 0], [1], [2], [5]][st.k5] }),
        panel: st => { const M = callSim(st.mode, st.k5); return { title: MODES[st.mode][0], rows: [{ k: 'Callee p', v: st.k5 < 1 || M.popped ? '-' : M.p === 'alias' ? 'is a' : 'own variable' }, { k: 'Caller a now', v: repr(M.o[M.a]), hl: st.k5 >= 2 }, { k: 'Output', v: M.out ? repr(M.out) : '-', hl: !!M.out }], foot: MODES[st.mode][1] }; },
      },
      // 6 ─────────────────
      {
        title: 'Why is vs == surprises you', tag: 'Deep dive',
        body: `<p><code>==</code> asks "equal values?". <code>is</code> asks "the <b>same object</b>?". CPython keeps one shared object for each small integer from <b>-5 to 256</b>, so <code>is</code> works there by accident and fails beyond.</p><p>Slide the number, then click the other cases.</p>`,
        note: ['Implementation detail', 'The -5..256 cache and string interning are CPython behaviours, not part of the Python language. They can change between versions and Since Python 3.8 the compiler warns (SyntaxWarning) when you write <code>is</code> with a literal. Use <code>is</code> only for <code>None</code> and true identity checks. Java has a similar trap: <code>Integer</code> values -128..127 are cached, so <code>==</code> is true for 127 and false for 128 (real Java 26 output).'],
        scene(api) {
          const st = api.st; const root = () => api.stage.firstChild;
          const draw = () => {
            const n = st.n6, lo = -20, hi = 300, pos = x => ((x - lo) / (hi - lo) * 100);
            api.stage.innerHTML = `<div class="lkv-pg"><div class="lkv-card ${isCached(n) ? '' : 'hot'}"><h5>python3: two ints made at run time</h5><div class="v" style="font-size:17px">a = int("${n}")<br>b = int("${n}")<br>a is b → <span style="color:${isCached(n) ? 'var(--accent)' : 'var(--bad)'}">${isCached(n)}</span> · a == b → True</div><div class="lkv-line"><div class="cache" style="left:${pos(-5)}%;width:${pos(257) - pos(-5)}%"></div><div class="pin" style="left:${pos(n)}%"></div></div><div class="m">shaded band = CPython's small-int cache (-5 .. 256), the amber pin is your number</div></div>
              <table class="lkv-tab"><tr><th>Setup</th><th>Test</th><th>Result</th></tr>${ISROWS.map((r, i) => `<tr data-id="r${i}" class="${i === st.row ? 'sel' : ''}"><td><code>${esc(r[0])}</code></td><td><code>${esc(r[1])}</code></td><td><b>${r[2]}</b></td></tr>`).join('')}</table><div class="m" style="margin:8px 4px;font-size:13px">${ISROWS[st.row][3]}</div></div>`;
          };
          onId(api, id => { st.row = +id.slice(1); draw(); api.refresh(); });
          const o = api.overlay(`<span class="slider">n <input type="range" min="-20" max="300" value="${st.n6}" data-n style="width:260px"><b>${st.n6}</b></span>`, 'bottom');
          o.addEventListener('input', e => { st.n6 = +e.target.value; e.target.nextElementSibling.textContent = st.n6; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Real python3 3.12.8 run', lines: [`${K('import')} sys`, `a = int(${S('"256"')}); b = int(${S('"256"')})`, `a ${K('is')} b          ${C('# True')}`, `a = int(${S('"257"')}); b = int(${S('"257"')})`, `a ${K('is')} b          ${C('# False')}`, `a == b          ${C('# True')}`, `s1 = ${S('"hello"')}`, `s3 = ${S('""')}.join([${S('"hel"')}, ${S('"lo"')}])`, `s1 ${K('is')} s3  ${C('# False')}   s1 == s3  ${C('# True')}`, `sys.intern(s3) ${K('is')} s1   ${C('# True')}`], hl: [st.n6 >= -5 && st.n6 <= 256 ? 2 : 4] }),
        panel: st => ({ title: 'Your number', rows: [{ k: 'n', v: st.n6 }, { k: 'In cache -5..256?', v: isCached(st.n6) ? 'yes' : 'no', hl: !isCached(st.n6) }, { k: 'a is b', v: String(isCached(st.n6)), hl: !isCached(st.n6) }], foot: 'Checked against real CPython 3.12 and 3.13: the cache is exactly -5 to 256 in both.' }),
      },
      // 7 ─────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Names are labels (or boxes), objects live on the heap, and copies can be shallow or deep. Optional quiz:</p>`,
        quiz: [
          { q: 'a = [[1], [2]]; b = a.copy(); b[0].append(9). What is a?', o: ['[[1], [2]]', '[[1, 9], [2]]', '[[1], [2], 9]', 'An error'], a: 1, why: 'copy() is shallow: b is a new outer list but its items are the same inner lists as a, so the append shows through a.' },
          { q: 'Python function f(p) runs p = [9]. What happens to the caller\'s variable?', o: ['It becomes [9]', 'Nothing: p was only rebound', 'It is deleted', 'A copy is made first'], a: 1, why: 'Call by sharing copies the reference. Rebinding the local name p cannot change the caller\'s name; mutating the shared object can.' },
          { q: 'In Java, what is Integer.MAX_VALUE + 1?', o: ['2147483648', 'An exception', '-2147483648', 'It depends on the JVM'], a: 2, why: 'Java specifies two\'s complement wrap-around for int. (Real output of javac and java: -2147483648.)' },
        ],
        scene(api) { api.svg(boxLabelSVG({ k1: 4, m1: 'label' })); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Name', sub: 'label vs box', v: 'binding' }, { k: 'Stack / heap', sub: 'frames / objects', v: 'two regions' }, { k: 'Copies', sub: 'alias, shallow, deep', v: 'sharing' }, { k: 'Integers', sub: 'fixed vs unbounded', v: 'wrap' }, { k: 'Arguments', sub: 'value, ref, sharing', v: 'three modes' }] }),
      },
    ],
  });
})();
