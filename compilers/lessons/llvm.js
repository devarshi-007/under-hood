// Lesson · Inside LLVM (Compiler Craft · Advanced Topics)
(() => {
  // ---------- shared helpers for the Advanced Topics lessons (guarded: load order is not guaranteed) ----------
  window.ADV = window.ADV || (() => {
    const css = document.createElement('style');
    css.textContent = `
      svg.adv text{font:600 13px var(--sans);fill:var(--ink)} svg.adv .m{font:600 13px var(--mono)} svg.adv .mb{font:800 14px var(--mono)}
      svg.adv .s{font:600 11px var(--mono);fill:var(--ink2)} svg.adv .b{font:800 15px var(--sans)} svg.adv .h{font:800 12px var(--sans);letter-spacing:.08em;fill:var(--ink2)}
      svg.adv .w{fill:#fff} svg.adv .dk{fill:#17181c} svg.adv .mid{text-anchor:middle} svg.adv .end{text-anchor:end}
      svg.adv .bx{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg.adv .bx.alt{fill:var(--panel2)}
      svg.adv .bx.hi{fill:var(--on-soft);stroke:var(--on);stroke-width:2} svg.adv .bx.ac{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
      svg.adv .bx.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2}
      svg.adv .bx.on{fill:var(--on);stroke:var(--on)} svg.adv .bx.acc{fill:var(--accent);stroke:var(--accent)} svg.adv .bx.red{fill:var(--bad);stroke:var(--bad)}
      svg.adv .bx.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg.adv .ok{fill:var(--accent)} svg.adv .no{fill:var(--bad)} svg.adv .onc{fill:var(--on)}
      svg.adv .dim{opacity:.32}
      svg.adv .ed{fill:none;stroke:var(--ink3);stroke-width:2} svg.adv .ed.hi{stroke:var(--on);stroke-width:3} svg.adv .ed.ac{stroke:var(--accent);stroke-width:2.5}
      svg.adv .ed.bad{stroke:var(--bad);stroke-width:2.5;stroke-dasharray:6 4} svg.adv .ed.dash{stroke-dasharray:5 4}
      svg.adv .ed.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:9 7;animation:flow .5s linear infinite}
      svg.adv .arh{fill:var(--ink3)} svg.adv .arh.hi{fill:var(--on)} svg.adv .arh.ac{fill:var(--accent)} svg.adv .arh.bad{fill:var(--bad)}
      svg.adv [data-id]{cursor:pointer} svg.adv [data-id]:hover>.bx{stroke:var(--accent);stroke-width:2.5}
      svg.adv .pop{animation:advpop .4s cubic-bezier(.2,1.5,.4,1);transform-box:fill-box;transform-origin:center}
      @keyframes advpop{from{transform:scale(.6);opacity:0}}
      svg.adv .fadein{animation:advfade .5s ease-out} @keyframes advfade{from{opacity:0}}
      svg.adv .blink{animation:blink 1.1s infinite}
      svg.adv .pulse{animation:advpulse 1s ease-in-out infinite} @keyframes advpulse{50%{opacity:.45}}
    `;
    document.head.appendChild(css);
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const SVG = (w, h, s) => `<svg class="scene adv" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="advA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh"/></marker>
      <marker id="advAh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh hi"/></marker>
      <marker id="advAa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh ac"/></marker>
      <marker id="advAb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh bad"/></marker></defs>${s}</svg>`;
    // code-panel colouring: x86 assembly (Intel syntax), comments start with ';' or '#'
    const asm = l => {
      const m = l.match(/\s(;|#)\s/), i = m ? m.index : (/^\s*[;#]/.test(l) ? l.search(/[;#]/) : -1);
      const code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
      const h = esc(code).replace(/^(\s*)([.\w$@<>"-]+:)/, '$1<span class="s">$2</span>').replace(/^(\s*)([a-z][a-z0-9]*)(?=\s|$)/, '$1<span class="k">$2</span>')
        .replace(/(^|[^\w>#.])(-?(?:0x[0-9a-f]+|\d+))\b/g, '$1<span class="n">$2</span>');
      return h + (com ? `<span class="c">${esc(com)}</span>` : '');
    };
    // C / Mini / shell, comments start with '//' or '/*' or a leading '#'
    const KW = /\b(let|fn|if|else|while|return|print|true|false|int|bool|void|for|static|extern|const|long|char|struct|unsigned|include|define|using|namespace|auto|restrict)\b/g;
    const src = l => {
      let i = l.indexOf('//'); const j = l.indexOf('/*'); if (j >= 0 && (i < 0 || j < i)) i = j;
      const code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
      return esc(code).replace(KW, '<span class="k">$1</span>').replace(/(^|[^\w])(\d+)\b/g, '$1<span class="n">$2</span>') + (com ? `<span class="c">${esc(com)}</span>` : '');
    };
    const sh = l => l.startsWith('$ ') ? `<span class="k">$</span> ${esc(l.slice(2))}` : l.startsWith('#') ? `<span class="c">${esc(l)}</span>` : esc(l);
    const timers = api => {
      const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
      api.onLeave(clear);
      return { after: (ms, f) => { const i = setTimeout(f, ms); ids.push(i); return i; }, every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
    };
    // overlay with delegated clicks on [data-a]
    const ov = (api, html, fn, pos = 'bottom') => { const o = api.overlay(html, pos); o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fn(b.dataset.a, b, o); }); return o; };
    const ov2 = (api, html, fn, pos = 'top') => { const o = document.createElement('div'); o.className = 'overlay ' + pos; o.innerHTML = html; api.stage.parentElement.appendChild(o); api.onLeave(() => o.remove()); o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fn(b.dataset.a, b, o); }); return o; };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const hx = (v, n = 0) => '0x' + v.toString(16).padStart(n, '0');
    const wrap = (t, n) => { const out = ['']; String(t).split(' ').forEach(w => { const c = out[out.length - 1]; if (c && (c + ' ' + w).length > n) out.push(w); else out[out.length - 1] = c ? c + ' ' + w : w; }); return out; };
    const COL = ['#4d8dff', '#f4a51c', '#3ccf6e', '#e0569b', '#a07cff', '#22b8cf', '#ff7a45', '#c0ca33'];
    return { esc, SVG, asm, src, sh, timers, ov, ov2, onId, hx, wrap, COL };
  })();
  const { esc, SVG, asm, src, sh, timers, ov, ov2, onId, hx, wrap, COL } = window.ADV;

  // ===== step 1: front ends and back ends (hand-written, simplified IR and assembly) =====
  const FE = {
    clang: { lang: 'C', src: ['int add(int a, int b) {', '  return a + b;', '}'], ir: ['define i32 @add(i32 %a, i32 %b) {', 'entry:', '  %add = add nsw i32 %a, %b   ; nsw: overflow is UB in C', '  ret i32 %add', '}'], why: 'C: signed overflow is undefined, so the add carries nsw' },
    rustc: { lang: 'Rust', src: ['pub fn add(a: i32, b: i32) -> i32 {', '    a + b', '}'], ir: ['define i32 @add(i32 %a, i32 %b) {   ; name demangled', 'start:', '  %_0 = add i32 %a, %b        ; wraps in release builds', '  ret i32 %_0', '}'], why: 'Rust release: overflow wraps, so a plain add (no nsw)' },
    swiftc: { lang: 'Swift', src: ['func add(_ a: Int32, _ b: Int32) -> Int32 {', '  return a + b', '}'], ir: ['define i32 @add(i32 %0, i32 %1) {   ; name demangled', 'entry:', '  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 %1)', '  %3 = extractvalue { i32, i1 } %2, 1', '  br i1 %3, label %trap, label %ok', 'ok:', '  %4 = extractvalue { i32, i1 } %2, 0', '  ret i32 %4', 'trap:                        ; Swift traps on overflow', '  call void @llvm.trap()', '  unreachable', '}'], why: 'Swift: overflow traps, so the IR checks and branches' },
  };
  const BE = {
    'x86-64': { plain: ['add:', '  lea eax, [rdi+rsi]', '  ret'], trap: ['add:', '  add edi, esi', '  jo .Ltrap', '  mov eax, edi', '  ret', '.Ltrap:', '  ud2'] },
    AArch64: { plain: ['add:', '  add w0, w0, w1', '  ret'], trap: ['add:', '  adds w0, w0, w1', '  b.vs .Ltrap', '  ret', '.Ltrap:', '  brk #0x1'] },
    'RISC-V': { plain: ['add:', '  addw a0, a0, a1', '  ret'], trap: ['add:', '  add a2, a0, a1', '  addw a0, a0, a1', '  bne a0, a2, .Ltrap', '  ret', '.Ltrap:', '  unimp'] },
    Wasm: { plain: ['(func $add (param i32 i32) (result i32)', '  local.get 0', '  local.get 1', '  i32.add)'], trap: ['(func $add (param i32 i32) (result i32)', '  ;; i32.add plus an overflow test', '  ;; that ends in "unreachable"', '  ...)'] },
  };
  const llc = l => { // LLVM IR colouring
    const i = l.indexOf(';'), code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
    return esc(code).replace(/^([\w.]+:)/, '<span class="s">$1</span>').replace(/\b(define|internal|alloca|load|store|br|label|ret|phi|add|mul|shl|sext|to|getelementptr|inbounds|icmp|slt|call|nsw|extractvalue|unreachable|ptr|i1|i32|i64|void)\b/g, '<span class="k">$1</span>').replace(/(^|[^\w%.#])(-?\d+)\b/g, '$1<span class="n">$2</span>') + (com ? `<span class="c">${esc(com)}</span>` : '');
  };

  // ===== step 2: a tiny "opt" that rebuilds a real-shaped function for any set of passes =====
  // C source of the function the passes work on
  const CSRC = ['static int twice(int x) { return x * 2; }', '', 'int f(int *a, int n, int k) {', '  int s = 0;', '  for (int i = 0; i < n; i++)', '    s += twice(a[i]) + a[i] + k * 4;', '  return s;', '}'];
  const PASSES = [['m2r', 'mem2reg', 'function(mem2reg)', 'Promote stack slots (alloca/load/store) to SSA registers with φ'], ['inl', 'inline', 'cgscc(inline)', 'Paste the body of twice() into the caller'], ['ic', 'instcombine', 'function(instcombine)', 'Peephole rewrites: x * 2 → x << 1'], ['scfg', 'simplifycfg', 'function(simplifycfg)', 'Merge for.inc into for.body: one block fewer'], ['gvn', 'gvn', 'function(gvn)', 'a[i] is loaded twice with no store between: reuse it'], ['licm', 'licm', 'function(loop-mssa(licm))', 'k * 4 never changes in the loop: hoist it out']];
  function buildIR(F) {
    const L = [], lab = n => L.push({ lab: n }), I = (t, tag = '') => L.push({ t, tag });
    const mulOp = (x, k, s) => F.ic ? `shl nsw i32 ${x}, ${s}` : `mul nsw i32 ${x}, ${k}`;
    let call;
    if (!F.inl) {
      L.push({ fn: 'define internal i32 @twice(i32 %x) {' }); lab('entry');
      if (!F.m2r) { I('%x.addr = alloca i32'); I('store i32 %x, ptr %x.addr'); I('%#t0 = load i32, ptr %x.addr'); I(`%mul = ${mulOp('%#t0', 2, 1)}`, 'ic'); }
      else I(`%mul = ${mulOp('%x', 2, 1)}`, 'ic');
      I('ret i32 %mul'); L.push({ end: 1 });
    }
    L.push({ fn: 'define i32 @f(ptr %a, i32 %n, i32 %k) {' });
    if (!F.m2r) {
      lab('entry');
      ['%a.addr = alloca ptr', '%n.addr = alloca i32', '%k.addr = alloca i32', '%s = alloca i32', '%i = alloca i32'].forEach(t => I(t, 'mem'));
      if (F.inl) I('%x.addr.i = alloca i32', 'inl');
      ['store ptr %a, ptr %a.addr', 'store i32 %n, ptr %n.addr', 'store i32 %k, ptr %k.addr', 'store i32 0, ptr %s', 'store i32 0, ptr %i'].forEach(t => I(t, 'mem'));
      I('br label %for.cond');
      lab('for.cond'); I('%#c0 = load i32, ptr %i', 'mem'); I('%#c1 = load i32, ptr %n.addr', 'mem'); I('%cmp = icmp slt i32 %#c0, %#c1'); I('br i1 %cmp, label %for.body, label %for.end');
      lab('for.body'); I('%#b0 = load ptr, ptr %a.addr', 'mem'); I('%#b1 = load i32, ptr %i', 'mem'); I('%idxprom = sext i32 %#b1 to i64'); I('%arrayidx = getelementptr inbounds i32, ptr %#b0, i64 %idxprom'); I('%#b2 = load i32, ptr %arrayidx');
      if (F.inl) { I('store i32 %#b2, ptr %x.addr.i', 'inl'); I('%#b3 = load i32, ptr %x.addr.i', 'inl'); I(`%mul.i = ${mulOp('%#b3', 2, 1)}`, 'inl ic'); call = '%mul.i'; }
      else { I('%call = call i32 @twice(i32 %#b2)'); call = '%call'; }
      I('%#b4 = load ptr, ptr %a.addr', 'mem'); I('%#b5 = load i32, ptr %i', 'mem'); I('%idxprom1 = sext i32 %#b5 to i64'); I('%arrayidx2 = getelementptr inbounds i32, ptr %#b4, i64 %idxprom1'); I('%#b6 = load i32, ptr %arrayidx2');
      I(`%add = add nsw i32 ${call}, %#b6`); I('%#b7 = load i32, ptr %k.addr', 'mem'); I(`%mul = ${mulOp('%#b7', 4, 2)}`, 'ic'); I('%add3 = add nsw i32 %add, %mul'); I('%#b8 = load i32, ptr %s', 'mem'); I('%add4 = add nsw i32 %#b8, %add3'); I('store i32 %add4, ptr %s', 'mem');
      if (!F.scfg) { I('br label %for.inc'); lab('for.inc'); }
      I('%#i0 = load i32, ptr %i', 'mem'); I('%inc = add nsw i32 %#i0, 1'); I('store i32 %inc, ptr %i', 'mem'); I('br label %for.cond', 'scfg');
      lab('for.end'); I('%#e0 = load i32, ptr %s', 'mem'); I('ret i32 %#e0');
    } else {
      const G = F.gvn, H = F.licm, latch = F.scfg ? '%for.body' : '%for.inc';
      lab('entry'); if (H) I(`%mul = ${mulOp('%k', 4, 2)}`, 'licm ic'); I('br label %for.cond');
      lab('for.cond'); I(`%s.0 = phi i32 [ 0, %entry ], [ %add4, ${latch} ]`, 'm2r scfg'); I(`%i.0 = phi i32 [ 0, %entry ], [ %inc, ${latch} ]`, 'm2r scfg'); I('%cmp = icmp slt i32 %i.0, %n', 'm2r'); I('br i1 %cmp, label %for.body, label %for.end');
      lab('for.body'); I('%idxprom = sext i32 %i.0 to i64', 'm2r'); I('%arrayidx = getelementptr inbounds i32, ptr %a, i64 %idxprom', 'm2r'); I('%#b0 = load i32, ptr %arrayidx');
      if (F.inl) { I(`%mul.i = ${mulOp('%#b0', 2, 1)}`, 'inl ic'); call = '%mul.i'; } else { I('%call = call i32 @twice(i32 %#b0)'); call = '%call'; }
      if (!G) { I('%idxprom1 = sext i32 %i.0 to i64', 'm2r'); I('%arrayidx2 = getelementptr inbounds i32, ptr %a, i64 %idxprom1', 'm2r'); I('%#b1 = load i32, ptr %arrayidx2'); }
      I(`%add = add nsw i32 ${call}, ${G ? '%#b0' : '%#b1'}`, G ? 'gvn' : '');
      if (!H) I(`%mul = ${mulOp('%k', 4, 2)}`, 'ic m2r');
      I('%add3 = add nsw i32 %add, %mul'); I('%add4 = add nsw i32 %s.0, %add3', 'm2r');
      if (!F.scfg) { I('br label %for.inc'); lab('for.inc'); }
      I('%inc = add nsw i32 %i.0, 1', 'm2r'); I('br label %for.cond', 'scfg');
      lab('for.end'); I('ret i32 %s.0', 'm2r');
    }
    L.push({ end: 1 });
    // renumber unnamed values per function, as LLVM's printer does
    let map = {}, n = 0;
    L.forEach(x => { if (x.fn) { map = {}; n = 0; } if (x.t) { const m = x.t.match(/^(%#\w+) =/); if (m) map[m[1]] = '%' + n++; x.map = map; } });
    L.forEach(x => { if (x.t) x.t = x.t.replace(/%#\w+/g, v => x.map[v]); });
    // which block each instruction lives in
    let blk = '', inT = false;
    L.forEach(x => { if (x.fn) inT = x.fn.includes('@twice'); if (x.lab) blk = inT ? 'twice' : x.lab; if (x.t) x.blk = blk; });
    return L;
  }
  const stats = L => { const f = L.filter(x => x.t && x.blk !== 'twice'); return { n: f.length, mem: f.filter(x => /^(store|%\S+ = load|%\S+ = alloca)/.test(x.t)).length, calls: f.filter(x => / call /.test(x.t)).length, loop: f.filter(x => /^for\.(cond|body|inc)$/.test(x.blk)).length, blocks: L.filter(x => x.lab).length - (L.some(x => x.fn && x.fn.includes('@twice')) ? 1 : 0), all: L.filter(x => x.t).length }; };
  const irText = L => L.map(x => x.fn ? x.fn : x.end ? '}' : x.lab ? x.lab + ':' : '  ' + x.t);

  // ===== step 3: analysis manager =====
  const AN = [['dt', 'DominatorTree', 'cfg'], ['li', 'LoopInfo', 'cfg'], ['aa', 'AliasAnalysis', 'ins'], ['scev', 'ScalarEvolution', 'ins']];
  const PM = { instcombine: { use: ['dt', 'aa'], keep: 'cfg', d: 'rewrites instructions, never touches the CFG' }, simplifycfg: { use: [], keep: 'none', d: 'rewires blocks: the CFG changes' }, gvn: { use: ['dt', 'aa'], keep: 'cfg', d: 'deletes redundant instructions' }, licm: { use: ['dt', 'li', 'aa', 'scev'], keep: 'cfg', d: 'moves code to the preheader' }, 'count-insts': { use: [], keep: 'all', d: 'only reads: preserves everything' } };

  // ===== step 5: MLIR levels (hand-written, simplified) =====
  const ML = [
    { d: 'linalg (on tensors)', know: 'It is a matmul: map to a tuned kernel or tensor cores', code: ['func.func @mm(%A: tensor<64x64xf32>, %B: tensor<64x64xf32>,', '             %C: tensor<64x64xf32>) -> tensor<64x64xf32> {', '  %R = linalg.matmul', '         ins(%A, %B : tensor<64x64xf32>, tensor<64x64xf32>)', '         outs(%C : tensor<64x64xf32>) -> tensor<64x64xf32>', '  return %R : tensor<64x64xf32>', '}'] },
    { d: 'linalg, tiled (scf.for)', know: 'Tiles of 16×16: fits in cache / shared memory', code: ['%R = scf.for %i = %c0 to %c64 step %c16 iter_args(%acc = %C) {', '  %r2 = scf.for %j = %c0 to %c64 step %c16 iter_args(%a2 = %acc) {', '    %tA = tensor.extract_slice %A[%i, 0] [16, 64] [1, 1]', '    %tB = tensor.extract_slice %B[0, %j] [64, 16] [1, 1]', '    %tC = tensor.extract_slice %a2[%i, %j] [16, 16] [1, 1]', '    %m  = linalg.matmul ins(%tA, %tB : ...) outs(%tC : ...)', '    %u  = tensor.insert_slice %m into %a2[%i, %j] [16, 16] [1, 1]', '    scf.yield %u', '  } ...'] },
    { d: 'affine loops (on memrefs)', know: 'Exact loop bounds and affine indices: precise dependence analysis', code: ['affine.for %i = 0 to 64 {', '  affine.for %j = 0 to 64 {', '    affine.for %k = 0 to 64 {', '      %a = affine.load %A[%i, %k] : memref<64x64xf32>', '      %b = affine.load %B[%k, %j] : memref<64x64xf32>', '      %c = affine.load %C[%i, %j] : memref<64x64xf32>', '      %p = arith.mulf %a, %b : f32', '      %s = arith.addf %c, %p : f32', '      affine.store %s, %C[%i, %j] : memref<64x64xf32>', '}}}'] },
    { d: 'llvm dialect', know: 'Only loads, stores, branches: "matmul" is gone', code: ['^bb3:  // inner loop body', '  %10 = llvm.mul %i, %c64 : i64', '  %11 = llvm.add %10, %k : i64', '  %12 = llvm.getelementptr %A[%11] : (!llvm.ptr, i64) -> !llvm.ptr, f32', '  %13 = llvm.load %12 : !llvm.ptr -> f32', '  ...', '  %20 = llvm.fmul %13, %17 : f32', '  %21 = llvm.fadd %19, %20 : f32', '  llvm.store %21, %18 : f32, !llvm.ptr', '  llvm.br ^bb2(%k1 : i64)'] },
  ];

  const P0 = () => ({ m2r: false, inl: false, ic: false, scfg: false, gvn: false, licm: false });

  Course.register({
    id: 'llvm',
    state: () => ({ fe: 'clang', be: 'x86-64', F: P0(), last: '', cache: {}, plog: [], comp: 0, hits: 0, cnt: { run: false, bi: -1, n: 0, done: false }, ml: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'One IR, many languages', tag: 'Big idea',
        body: `<p><b>LLVM</b> is a compiler toolkit built around one typed IR. <b>Front ends</b> (clang, rustc, swiftc, and many more) only have to produce LLVM IR; one shared <b>optimiser</b> improves it; <b>back ends</b> turn it into x86-64, ARM, RISC-V or WebAssembly. That is the M + N idea from <a href="#/ir">Intermediate representation</a>, at industrial scale.</p>
               <p>Pick a language and a target.</p>`,
        note: ['Same IR, different meaning', 'Look at the <code>add</code>. C says signed overflow is undefined (<code>nsw</code>), Rust release builds wrap, Swift traps. The front end encodes the <b>language rules</b> in the IR, and the optimiser respects them.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = `<text class="h" x="20" y="24">FRONT ENDS</text><text class="h mid" x="340" y="24">MIDDLE</text><text class="h end" x="660" y="24">BACK ENDS</text>`;
            const fes = Object.keys(FE), bes = Object.keys(BE);
            fes.forEach((k, i) => { const y = 50 + i * 74, on = st.fe === k;
              s += `<g data-id="fe:${k}"><rect class="bx ${on ? 'hi' : ''}" x="20" y="${y}" width="140" height="54" rx="12"/><text class="mb" x="34" y="${y + 24}">${k}</text><text class="s" x="34" y="${y + 42}">${FE[k].lang}</text></g>`;
              s += `<path class="ed ${on ? 'flow' : ''}" d="M164 ${y + 27}C210 ${y + 27} 210 160 254 160" ${on ? '' : 'opacity=".5"'}/>`; });
            s += `<rect class="bx ac" x="258" y="112" width="164" height="96" rx="14"/><text class="mb mid" x="340" y="142">LLVM IR</text><text class="s mid" x="340" y="164">opt: ~100 passes</text><text class="s mid" x="340" y="182">mem2reg · inline · gvn</text><text class="s mid" x="340" y="198">licm · vectorize …</text>`;
            bes.forEach((k, i) => { const y = 34 + i * 66, on = st.be === k;
              s += `<path class="ed ${on ? 'flow' : ''}" d="M426 160C470 160 470 ${y + 25} 516 ${y + 25}" ${on ? '' : 'opacity=".5"'}/>`;
              s += `<g data-id="be:${k}"><rect class="bx ${on ? 'hi' : ''}" x="520" y="${y}" width="140" height="50" rx="12"/><text class="mb" x="534" y="${y + 30}">${k}</text></g>`; });
            // output preview
            const asmL = BE[st.be][st.fe === 'swiftc' ? 'trap' : 'plain'];
            s += `<rect class="bx" x="20" y="290" width="640" height="${Math.max(asmL.length, 3) * 17 + 36}" rx="12"/><text class="h" x="34" y="312">${FE[st.fe].lang.toUpperCase()} → ${st.be.toUpperCase()}</text>`;
            FE[st.fe].src.forEach((l, i) => s += `<text class="s" x="34" y="${334 + i * 17}" style="fill:var(--ink)">${esc(l)}</text>`);
            asmL.forEach((l, i) => s += `<text class="s" x="380" y="${334 + i * 17}" style="fill:var(--accent)">${esc(l)}</text>`);
            api.svg(SVG(680, 290 + Math.max(asmL.length, 3) * 17 + 48, s)); api.refresh();
          };
          onId(api, id => { const [t, k] = id.split(':'); st[t] = k; draw(); if (t === 'fe' && k === 'swiftc') api.toast('Swift: the IR itself contains the <b>overflow check</b>'); });
          draw();
        },
        code: st => ({ title: `LLVM IR from ${st.fe} (hand-written, simplified)`, lines: FE[st.fe].ir.map(llc).concat(['', `<span class="c">; ${esc(FE[st.fe].why)}</span>`]), hl: FE[st.fe].ir.map((l, i) => /add|overflow/.test(l) && i > 0 ? i : -1).filter(i => i >= 0) }),
        panel: st => ({ title: 'This path', rows: [{ k: 'Front end', v: st.fe }, { k: 'Optimiser', v: 'shared by all' }, { k: 'Back end', v: st.be, hl: true }, { k: 'Overflow rule', v: { clang: 'undefined (nsw)', rustc: 'wraps', swiftc: 'traps' }[st.fe] }], foot: 'Real compilers name things differently (Rust and Swift mangle names); the shapes shown are what you would see on Compiler Explorer.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Toggle the passes', tag: 'Play',
        body: `<p>Optimisation in LLVM is a <b>pipeline of passes</b>: small programs that each read IR and write better IR. Below is <code>f</code> as clang emits it at <code>-O0</code>: every variable lives in memory (<code>alloca</code>, <code>load</code>, <code>store</code>).</p>
               <p>Switch passes on. Start with <b>mem2reg</b>; GVN and LICM need it here.</p>`,
        note: ['Try it for real', 'Clang marks -O0 functions <code>optnone</code>, so add <code>-Xclang -disable-O0-optnone</code>, then run <code>opt</code> with your own pipeline. <code>opt -print-after-all</code> shows the IR after every pass. The IR here is hand-written to match that output, with <code>align</code> and metadata trimmed.'],
        scene(api) {
          const st = api.st;
          let prev = new Set();
          const draw = (fresh) => {
            const L = buildIR(st.F), now = new Set(L.filter(x => x.t).map(x => x.t));
            const col = { twice: 0, entry: 0, 'for.cond': 1, 'for.end': 0, 'for.body': 1, 'for.inc': 1 };
            const lh = 13.5, cx = [8, 258], cw = [242, 428];
            const yy = [12, 12]; let s = '';
            // group lines into blocks
            const blocks = []; let cur = null;
            L.forEach(x => { if (x.fn) { cur = { name: x.fn.includes('@twice') ? '@twice' : 'entry', fnHead: x.fn, lines: [] }; blocks.push(cur); }
              else if (x.lab) { if (cur && cur.lines.length === 0 && !cur.lab) cur.lab = x.lab; else { cur = { name: x.lab, lab: x.lab, lines: [] }; blocks.push(cur); } if (cur.fnHead && !cur.lab) cur.lab = x.lab; }
              else if (x.t) cur.lines.push(x); });
            blocks.forEach(b => { const key = b.fnHead && b.fnHead.includes('@twice') ? 'twice' : b.lab, c = col[key] || 0, h = b.lines.length * lh + (b.fnHead ? 38 : 24);
              const y = yy[c]; yy[c] += h + 10;
              s += `<rect class="bx ${key === 'twice' ? 'alt' : ''}" x="${cx[c]}" y="${y}" width="${cw[c]}" height="${h}" rx="8"/>`;
              let ty = y + 16;
              if (b.fnHead) { s += `<text class="s" x="${cx[c] + 6}" y="${ty}" style="fill:var(--accent);font-size:10px">${esc(b.fnHead.replace(' {', ''))}</text>`; ty += 14; }
              s += `<text class="s" x="${cx[c] + 8}" y="${ty}" style="fill:var(--on);font-weight:800">${b.lab}:</text>`; ty += 2;
              b.lines.forEach((x, i) => { const isNew = fresh && !prev.has(x.t); const mem = /^(store|%\S+ = (load|alloca))/.test(x.t);
                if (isNew) s += `<rect x="${cx[c] + 4}" y="${ty + i * lh + 3}" width="${cw[c] - 8}" height="${lh}" rx="3" fill="var(--accent-soft)" class="fadein"/>`;
                s += `<text class="m" x="${cx[c] + 12}" y="${ty + i * lh + 13}" style="font-size:10.5px;${mem ? 'fill:var(--bad)' : x.t.startsWith('%s.0 = phi') || x.t.startsWith('%i.0 = phi') ? 'fill:var(--accent)' : ''}">${esc(x.t)}</text>`; });
            });
            api.svg(SVG(694, Math.max(yy[0], yy[1]) + 4, s)); api.refresh();
            prev = now;
          };
          const ctl = () => PASSES.map(([k, n]) => { const dis = (k === 'gvn' || k === 'licm') && !st.F.m2r; return `<button class="sbtn ${st.F[k] ? 'pri' : ''}" data-a="${k}" ${dis ? 'style="opacity:.45"' : ''}>${n}</button>`; }).join('') + `<button class="sbtn" data-a="none">-O0</button>`;
          const o = ov(api, ctl(), a => {
            const before = stats(buildIR(st.F)).n;
            if (a === 'none') { st.F = P0(); st.last = ''; }
            else if ((a === 'gvn' || a === 'licm') && !st.F.m2r) { api.toast('Run <b>mem2reg</b> first: values still live in memory'); return; }
            else { st.F[a] = !st.F[a]; st.last = st.F[a] ? a : ''; if (a === 'm2r' && !st.F.m2r) { st.F.gvn = false; st.F.licm = false; } }
            o.innerHTML = ctl(); draw(true);
            const d = stats(buildIR(st.F)).n - before; if (st.last && d < 0) api.toast(`<b>${PASSES.find(p => p[0] === st.last)[1]}</b>: ${d} instructions in f`);
          });
          prev = new Set(buildIR(st.F).filter(x => x.t).map(x => x.t));
          draw(false);
        },
        code: st => { const on = PASSES.filter(p => st.F[p[0]]); return { title: 'Reproduce it (needs clang + opt)', lines: [...CSRC.map(src), '', sh('$ clang -O0 -Xclang -disable-O0-optnone -fno-discard-value-names -S -emit-llvm f.c -o f.ll'), on.length ? sh(`$ opt -S f.ll -passes='${on.map(p => p[2]).join(',')}'`) : '<span class="c"># no passes yet: this is clang -O0</span>', '', ...PASSES.map(([k, n, , d]) => `<span class="${st.F[k] ? 'k' : 'c'}">${st.F[k] ? '✓' : '·'} ${n}</span>: ${esc(d)}`)], hl: st.last ? [12 + PASSES.findIndex(p => p[0] === st.last)] : [5] }; },
        panel: st => { const S = stats(buildIR(st.F)), B = stats(buildIR(P0())); return { title: 'Function f', rows: [{ k: 'Instructions', v: `${S.n}  (was ${B.n})`, hl: true }, { k: 'Memory ops', sub: 'alloca / load / store', v: S.mem }, { k: 'Calls', v: S.calls }, { k: 'In the loop', v: S.loop }, { k: 'Blocks', v: S.blocks }], foot: 'Red lines touch memory. Green φ lines appear once mem2reg turns the variables into SSA values (see <a href="#/ssa">Control flow &amp; SSA</a>).' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Analyses are cached', tag: 'Play',
        body: `<p>Passes need facts: which block <b>dominates</b> which, where the <b>loops</b> are, whether two pointers may <b>alias</b>. These <b>analyses</b> are expensive, so LLVM's pass manager computes them on demand and <b>caches</b> them. After each pass, the pass reports what it <b>preserved</b>; everything else is thrown away.</p>
               <p>Run passes and watch the cache.</p>`,
        note: ['PreservedAnalyses', 'Every new-pass-manager pass returns a <code>PreservedAnalyses</code> object. A pass that never changes the CFG says "CFG analyses preserved", so the dominator tree survives. Forgetting to invalidate is a classic source of miscompiles.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = (pass, phase) => {
            let s = `<text class="h" x="20" y="24">ANALYSIS CACHE (for function f)</text>`;
            AN.forEach(([k, n, kind], i) => { const y = 38 + i * 58, c = st.cache[k], used = pass && PM[pass].use.includes(k);
              const cls = c === 'new' ? 'hi' : c === 'hit' ? 'ac' : c === 'ok' ? 'ac' : c === 'gone' ? 'bad' : 'ghost';
              s += `<rect class="bx ${cls}" x="20" y="${y}" width="300" height="48" rx="10"/><text class="mb" x="36" y="${y + 22}">${n}</text><text class="s" x="36" y="${y + 39}">${kind === 'cfg' ? 'depends on the CFG' : 'depends on instructions'}</text>`;
              s += `<text class="m end" x="306" y="${y + 30}" style="fill:${c === 'gone' ? 'var(--bad)' : c ? 'var(--accent)' : 'var(--ink3)'}">${{ new: 'computed', hit: 'cache hit ✓', ok: 'cached', gone: 'invalidated' }[c] || 'empty'}</text>`;
              if (used && phase === 0) s += `<path class="ed flow" d="M326 ${y + 24}H392"/>`; });
            s += `<rect class="bx ${pass ? 'hi' : ''}" x="400" y="38" width="264" height="112" rx="12"/><text class="h" x="414" y="60">PASS</text><text class="mb" x="414" y="86">${pass || '–'}</text>${wrap(pass ? PM[pass].d : 'pick a pass below', 34).map((l, i) => `<text class="s" x="414" y="${106 + i * 15}">${esc(l)}</text>`).join('')}<text class="s" x="414" y="136" style="fill:var(--ink)">${pass ? 'preserves: ' + { cfg: 'CFG analyses', none: 'nothing', all: 'everything' }[PM[pass].keep] : ''}</text>`;
            s += `<text class="h" x="400" y="174">LOG</text>`;
            st.plog.slice(-6).forEach((l, i) => s += `<text class="s" x="400" y="${196 + i * 18}" style="fill:var(--ink)">${esc(l)}</text>`);
            api.svg(SVG(680, 280, s)); api.refresh();
          };
          let busy = false;
          const run = p => {
            if (busy) return; busy = true; T.clear();
            Object.keys(st.cache).forEach(k => { if (st.cache[k] === 'gone') delete st.cache[k]; else if (st.cache[k]) st.cache[k] = 'ok'; });
            const used = PM[p].use; let nc = 0, nh = 0;
            used.forEach(k => { if (st.cache[k]) { st.cache[k] = 'hit'; nh++; } else { st.cache[k] = 'new'; nc++; } });
            st.comp += nc; st.hits += nh;
            st.plog.push(`${p}: ${nc} computed, ${nh} reused`); st.lastp = p; draw(p, 0);
            T.after(900, () => {
              const keep = PM[p].keep;
              Object.keys(st.cache).forEach(k => { const kind = AN.find(a => a[0] === k)[2]; if (keep === 'none' || (keep === 'cfg' && kind !== 'cfg')) st.cache[k] = 'gone'; });
              const g = Object.values(st.cache).filter(v => v === 'gone').length; if (g) st.plog.push(`  → ${g} analys${g > 1 ? 'es' : 'is'} invalidated`);
              busy = false; draw(p, 1);
            });
          };
          ov(api, Object.keys(PM).map(p => `<button class="sbtn pri" data-a="${p}">${p}</button>`).join('') + `<button class="sbtn" data-a="clear">↺</button>`, a => { if (a === 'clear') { T.clear(); busy = false; st.cache = {}; st.plog = []; st.comp = 0; st.hits = 0; st.lastp = ''; draw(); } else run(a); });
          draw(st.lastp, 1);
        },
        code: st => ({ title: 'How a pass asks for an analysis (C++)', lines: ['PreservedAnalyses MyPass::run(Function &F, FunctionAnalysisManager &AM) {', '  // cached? returned at once. if not, computed now', '  auto &DT = AM.getResult&lt;DominatorTreeAnalysis&gt;(F);', '  auto &LI = AM.getResult&lt;LoopAnalysis&gt;(F);', '  ...', '  if (!Changed)', '    return PreservedAnalyses::all();', '  PreservedAnalyses PA;', '  PA.preserveSet&lt;CFGAnalyses&gt;();  // DT, LoopInfo survive', '  return PA;', '}', '<span class="c">// simplified from LLVM\'s pattern; not the exact LICM source</span>'], hl: st.lastp === 'simplifycfg' ? [7] : st.lastp === 'count-insts' ? [6] : st.lastp ? [2, 3, 8] : [] }),
        panel: st => ({ title: 'Pass manager', rows: [{ k: 'Analyses computed', v: st.comp }, { k: 'Cache hits', v: st.hits, hl: st.hits > 0 }, { k: 'Last pass', v: st.lastp || '–' }], foot: 'Try instcombine → gvn → licm (lots of reuse), then simplifycfg (everything CFG-based is gone).' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Write your own pass', tag: 'Play',
        body: `<p>A pass is just C++. With the <b>new pass manager</b>, a function pass is a struct with a <code>run(Function&amp;, FunctionAnalysisManager&amp;)</code> method. LLVM IR is a tree of objects you can loop over: a <code>Function</code> holds <code>BasicBlock</code>s, which hold <code>Instruction</code>s.</p>
               <p>Run our <code>count-insts</code> pass over <code>f</code> as you left it.</p>`,
        note: ['Build and run', 'Compile it as a plugin (<code>-shared -fPIC</code> plus <code>llvm-config --cxxflags</code>), then: <code>opt -load-pass-plugin=./CountInsts.so -passes=count-insts -disable-output f.ll</code>. Real passes like instcombine are the same shape, just much bigger.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const L = buildIR(st.F), blocks = [];
            L.filter(x => x.t && x.blk !== 'twice').forEach(x => { const b = blocks[blocks.length - 1]; if (b && b.n === x.blk) b.c++; else blocks.push({ n: x.blk, c: 1 }); });
            st.cnt.blocks = blocks;
            const C = st.cnt; let s = `<text class="h" x="20" y="24">for (BasicBlock &amp;BB : F)   N += BB.size();</text>`;
            let run = 0;
            blocks.forEach((b, i) => { const y = 40 + i * 52, on = i === C.bi, done = i < C.bi || C.done; if (done || on) run += b.c;
              s += `<rect class="bx ${on ? 'hi' : done ? 'ac' : ''}" x="20" y="${y}" width="230" height="42" rx="10"/><text class="mb" x="34" y="${y + 27}">${b.n}</text><text class="m end" x="238" y="${y + 27}">${b.c} inst</text>`;
              for (let j = 0; j < b.c; j++) s += `<rect x="${262 + j * 13}" y="${y + 12}" width="10" height="18" rx="2" fill="${done || on ? 'var(--accent)' : 'var(--line)'}" ${on ? `class="pop" style="animation-delay:${j * 0.04}s"` : ''}/>`; });
            s += `<rect class="bx ${C.done ? 'ac' : ''}" x="20" y="${44 + blocks.length * 52}" width="640" height="40" rx="10"/><text class="m" x="34" y="${69 + blocks.length * 52}">${C.done ? `$ opt ... → f: ${run} instructions` : `N = ${run}`}</text>`;
            api.svg(SVG(680, 96 + blocks.length * 52, s)); api.refresh();
          };
          ov(api, `<button class="sbtn pri" data-a="run">▶ Run count-insts</button><button class="sbtn" data-a="o0">use -O0 IR</button><button class="sbtn" data-a="all">use all 6 passes</button>`, a => {
            if (a === 'o0') st.F = P0(); if (a === 'all') st.F = { m2r: true, inl: true, ic: true, scfg: true, gvn: true, licm: true };
            T.clear(); st.cnt = { bi: -1, done: false };
            if (a === 'run') { draw(); let i = 0; T.every(500, () => { const n = st.cnt.blocks.length; if (i >= n) { st.cnt.done = true; st.cnt.bi = n; T.clear(); draw(); return; } st.cnt.bi = i++; draw(); }); }
            else draw();
          });
          draw();
        },
        code: () => ({ title: 'CountInsts.cpp: a complete pass plugin', lines: ['#include "llvm/IR/PassManager.h"', '#include "llvm/Passes/PassBuilder.h"', '#include "llvm/Passes/PassPlugin.h"', 'using namespace llvm;', '', 'struct CountInsts : PassInfoMixin&lt;CountInsts&gt; {', '  PreservedAnalyses run(Function &amp;F, FunctionAnalysisManager &amp;) {', '    unsigned N = 0;', '    for (BasicBlock &amp;BB : F)', '      N += BB.size();', '    errs() &lt;&lt; F.getName() &lt;&lt; ": " &lt;&lt; N &lt;&lt; " instructions\\n";', '    return PreservedAnalyses::all();   // we changed nothing', '  }', '};', '', 'extern "C" LLVM_ATTRIBUTE_WEAK PassPluginLibraryInfo', 'llvmGetPassPluginInfo() {', '  return {LLVM_PLUGIN_API_VERSION, "CountInsts", "0.1",', '    [](PassBuilder &amp;PB) {', '      PB.registerPipelineParsingCallback(', '        [](StringRef Name, FunctionPassManager &amp;FPM,', '           ArrayRef&lt;PassBuilder::PipelineElement&gt;) {', '          if (Name != "count-insts") return false;', '          FPM.addPass(CountInsts());', '          return true;', '        });', '    }};', '}'], hl: [8, 9] }),
        panel: st => { const S = stats(buildIR(st.F)); return { title: 'Input to the pass', rows: [{ k: 'Passes already run', v: PASSES.filter(p => st.F[p[0]]).map(p => p[1]).join(', ') || 'none (-O0)' }, { k: 'Blocks in f', v: S.blocks }, { k: 'Instructions in f', v: S.n, hl: true }], foot: 'Change the passes in the previous step and come back: the count follows.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'MLIR: many levels of IR', tag: 'Deep dive',
        body: `<p>LLVM IR is <b>low level</b>: by the time a matrix multiply reaches it, it is just loops of loads and stores, and "this is a matmul" is lost. <b>MLIR</b> (from the LLVM project, 2019) lets a compiler use many IRs, called <b>dialects</b>, and <b>lower</b> step by step, optimising at each level while the high-level facts are still visible.</p>
               <p>Lower a 64×64 matmul one level at a time.</p>`,
        note: ['Who uses it?', 'MLIR sits inside machine-learning compilers (TensorFlow\'s XLA path, IREE, OpenAI Triton, PyTorch tooling), hardware design tools (CIRCT) and the Flang Fortran compiler.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const k = st.ml; let s = '';
            ML.forEach((m, i) => { const y = 20 + i * 62, on = i === k, past = i < k;
              s += `<g data-id="${i}"><rect class="bx ${on ? 'hi' : past ? 'ac' : ''}" x="20" y="${y}" width="230" height="52" rx="10"/><text class="mb" x="34" y="${y + 23}">${i + 1}. ${m.d.replace(/ \(.*/, '')}</text><text class="s" x="34" y="${y + 41}">${(m.d.match(/\((.*)\)/) || ['', ''])[1]}</text></g>`;
              if (i < 3) s += `<path class="ed ${i < k ? 'ac' : ''}" d="M135 ${y + 54}V${y + 60}" marker-end="url(#${i < k ? 'advAa' : 'advA'})"/>`; });
            // picture of the computation at this level
            const X = 280, Y = 20, W = 380;
            s += `<rect class="bx" x="${X}" y="${Y}" width="${W}" height="240" rx="12"/>`;
            if (k === 0) { s += `<rect x="${X + 110}" y="${Y + 40}" width="160" height="160" rx="10" fill="${COL[0]}" opacity=".85" class="pop"/><text class="mb mid w" x="${X + 190}" y="${Y + 116}">matmul</text><text class="s mid w" x="${X + 190}" y="${Y + 136}" style="fill:#fff">64 × 64 · one op</text>`; }
            if (k === 1) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) s += `<rect x="${X + 110 + j * 40}" y="${Y + 40 + i * 40}" width="36" height="36" rx="5" fill="${COL[(i + j) % 2 ? 0 : 5]}" opacity=".85" class="pop" style="animation-delay:${(i * 4 + j) * 0.03}s"/>`; s += `<text class="s mid" x="${X + 190}" y="${Y + 222}">16 tiles of 16 × 16</text>`; }
            if (k === 2) { ['for i in 0..64', 'for j in 0..64', 'for k in 0..64', 'C[i][j] += A[i][k] * B[k][j]'].forEach((t, i) => s += `<rect x="${X + 20 + i * 20}" y="${Y + 30 + i * 46}" width="${340 - i * 40}" height="${196 - i * 46 - 8}" rx="8" fill="none" stroke="${COL[i]}" stroke-width="2.5" class="pop"/><text class="m" x="${X + 32 + i * 20}" y="${Y + 52 + i * 46}" style="font-size:12px">${t}</text>`); }
            if (k === 3) { [['bb0', 70, 40], ['bb1', 190, 40], ['bb2', 190, 110], ['bb3', 70, 110], ['bb4', 130, 180]].forEach(([n, x, y], i) => s += `<rect x="${X + x}" y="${Y + y}" width="90" height="40" rx="6" fill="${COL[3]}" opacity=".8" class="pop"/><text class="m mid w" x="${X + x + 45}" y="${Y + y + 25}">${n}</text>`); s += `<path class="ed" d="M${X + 160} ${Y + 60}H${X + 186}M${X + 235} ${Y + 80}V${Y + 106}M${X + 186} ${Y + 130}H${X + 164}M${X + 115} ${Y + 150}C${X + 115} ${Y + 170} ${X + 140} ${Y + 170} ${X + 160} ${Y + 178}"/><text class="s mid" x="${X + 190}" y="${Y + 236}">loads, stores, branches</text>`; }
            s += `<text class="h" x="280" y="288">STILL KNOWN AT THIS LEVEL</text>${wrap(ML[k].know, 46).map((l, i) => `<text class="m" x="280" y="${310 + i * 18}" style="fill:var(--accent)">${esc(l)}</text>`).join('')}`;
            api.svg(SVG(680, 346, s)); api.refresh();
          };
          ov(api, `<button class="sbtn" data-a="up">▲ Raise</button><button class="sbtn pri" data-a="down">▼ Lower</button>`, a => { st.ml = Math.max(0, Math.min(3, st.ml + (a === 'down' ? 1 : -1))); draw(); if (st.ml === 3 && a === 'down') api.toast('Now it is plain LLVM IR territory: <b>matmul is forgotten</b>'); });
          onId(api, i => { st.ml = +i; draw(); });
          draw();
        },
        code: st => ({ title: `MLIR, ${ML[st.ml].d} (hand-written, simplified)`, lines: ML[st.ml].code.map(l => esc(l).replace(/\b(linalg\.\w+|scf\.\w+|affine\.\w+|tensor\.\w+|arith\.\w+|llvm\.\w+|func\.func|return)\b/g, '<span class="k">$1</span>').replace(/(\/\/.*)$/, '<span class="c">$1</span>')), hl: ML[st.ml].code.map((l, i) => /matmul|mulf|fmul/.test(l) ? i : -1).filter(i => i >= 0) }),
        panel: st => ({ title: 'Level ' + (st.ml + 1) + ' of 4', rows: [{ k: 'Dialect', v: ML[st.ml].d }, { k: 'Good for', v: ['picking kernels, fusion', 'tiling for caches / GPUs', 'polyhedral loop transforms', 'handing to LLVM back ends'][st.ml], hl: true }, { k: 'Next lowering', v: ['tile', 'bufferize + to loops', 'lower to llvm', 'translate to LLVM IR'][st.ml] }], foot: 'Each dialect has its own ops and types; passes either transform inside one dialect or lower from one dialect to the next. The final step is translation to ordinary LLVM IR.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>LLVM splits a compiler into front ends, one IR with a shared pipeline of passes, and many back ends. Passes are small C++ classes; analyses are cached and invalidated by the pass manager; MLIR adds higher levels above LLVM IR. Next: <b>loop optimisations</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Which pass turns <code>alloca</code>/<code>load</code>/<code>store</code> of local variables into SSA values with φ nodes?', o: ['instcombine', 'mem2reg', 'licm', 'gvn'], a: 1, why: 'mem2reg (or the more general SROA) promotes stack slots to registers.' },
          { q: 'C\'s <code>a + b</code> on ints becomes <code>add nsw</code>. What does <code>nsw</code> let the optimiser assume?', o: ['The add never overflows (signed)', 'The values are non-zero', 'No side effects', 'Results are rounded'], a: 0, why: 'No Signed Wrap: overflow would be undefined behaviour in C, so it is assumed not to happen.' },
          { q: 'After simplifycfg rewires blocks, the cached dominator tree is…', o: ['still valid', 'invalidated, recomputed when next needed', 'saved to disk', 'merged'], a: 1, why: 'A CFG change invalidates CFG analyses; the pass manager recomputes them on demand.' },
        ],
        scene(api) {
          let s = '';
          ['clang', 'rustc', 'swiftc'].forEach((n, i) => s += `<rect class="bx" x="30" y="${30 + i * 64}" width="130" height="48" rx="10"/><text class="mb mid" x="95" y="${60 + i * 64}">${n}</text><path class="ed ac" d="M164 ${54 + i * 64}C220 ${54 + i * 64} 220 118 262 118" />`);
          s += `<rect class="bx ac" x="266" y="80" width="150" height="76" rx="12"/><text class="mb mid" x="341" y="114">LLVM IR</text><text class="s mid" x="341" y="136">passes</text>`;
          ['x86-64', 'AArch64', 'RISC-V', 'Wasm'].forEach((n, i) => s += `<path class="ed ac" d="M420 118C470 118 470 ${44 + i * 50} 512 ${44 + i * 50}"/><rect class="bx hi" x="516" y="${22 + i * 50}" width="130" height="42" rx="10"/><text class="mb mid" x="581" y="${48 + i * 50}">${n}</text>`);
          api.svg(SVG(680, 240, s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Front ends', sub: 'clang, rustc, swiftc', v: '→ LLVM IR' }, { k: 'Passes', sub: 'mem2reg, inline, gvn…', v: 'IR → IR' }, { k: 'Analyses', sub: 'cached, invalidated', v: 'PreservedAnalyses' }, { k: 'Your own pass', sub: 'PassInfoMixin', v: 'run(F, AM)' }, { k: 'MLIR', sub: 'dialects', v: 'lower gradually' }], foot: 'Next up: <b>Loop optimisations &amp; vectorisation</b>.' }),
      },
    ],
  });
})();
