// Lesson · LTO & Profile-Guided Optimization (Compiler Craft · Advanced Topics)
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

  // ===== step 1: real objdump of main, gcc 16 -O2 with and without -flto =====
  const NOLTO = ['main:', '  sub rsp,0x8', '  mov edi,0x5', '  call square', '  imul eax,DWORD PTR [rip+0x2fc3]  # scale', '  lea rdi,[rip+0xfa8]  # "%d\\n"', '  mov esi,eax', '  xor eax,eax', '  call printf@plt', '  xor eax,eax', '  add rsp,0x8', '  ret', '', 'square:', '  imul edi,edi', '  mov eax,edi', '  ret'];
  const LTO = ['main:', '  sub rsp,0x8', '  mov esi,0x4b         # 75, computed at link time', '  lea rdi,[rip+0xfb4]  # "%d\\n"', '  xor eax,eax', '  call printf@plt', '  xor eax,eax', '  add rsp,0x8', '  ret', '', '# square: gone (inlined everywhere, then deleted)'];
  const LSTEPS = [['Merge the IR of every file', 'the -flto objects contain GIMPLE, not machine code'], ['Inline square(5)', 'its body is visible now: 5 * 5'], ['scale is never written', 'no file stores to it, so it is the constant 3'], ['Fold 5 * 5 * 3 = 75', 'printf just gets 75'], ['Delete square()', 'nothing calls it any more']];

  // ===== step 3/4: the real PGO experiment (p.c) =====
  const PC = ['__attribute__((noinline)) int classify(int x) {', '    if (x < 0)            /* rare: bad input */', '        return -1;', '    return x % 7;', '}', 'int main(int argc, char **argv) {', '    int n = argc > 1 ? atoi(argv[1]) : 1000000;', '    long s = 0;', '    for (int i = 0; i < n; i++)', '        s += classify(i);', '    printf("%ld\\n", s);', '}'];
  const INSTR = ['classify:   # gcc -O2 -fprofile-generate (excerpt, real)', '  ...', '  test ecx, ecx', '  js .L10                       # x < 0 ?', '  mov edx, ecx', '  mov eax, ecx', '  add QWORD PTR __gcov0.classify[rip+8], 1   # count!', '  imul rdx, rdx, 613566757      # x % 7, by multiplication', '  ...'];
  // blocks of main, from the real assembly (sizes = instruction counts)
  const LAY0 = [['A', 'entry: argc > 1 ?', 4, 'hot'], ['B', 'loop setup', 2, 'hot'], ['C', 'loop: call classify', 7, 'hot'], ['D', 'printf, return', 6, 'hot'], ['E', 'parse argv[1]', 7, 'hot'], ['F', 'n <= 0 path', 2, 'cold']];
  const PATH0 = ['A', 'E', 'B', 'C', 'D'];
  const LAY1 = [['A', 'entry: argc > 1 ?', 5, 'hot'], ['E', 'parse argv[1]', 8, 'hot'], ['B', 'loop setup', 2, 'hot'], ['C', 'loop: call classify', 7, 'hot'], ['D', 'printf, return', 9, 'hot'], ['F', 'jmp to cold', 1, 'cold'], ['X', 'main.cold (.text.unlikely)', 4, 'cold']];
  const PGOASM = ['main:                          # .text.startup', '  sub rsp, 24', '  sub edi, 1', '  ...', '  jle .L5                      # no argument? (cold)', '  mov rdi, QWORD PTR 8[rsi]    # falls through: hot', '  call __isoc23_strtol@PLT', '  ...', '.L4:                           # the hot loop', '  mov edi, ebx', '  add ebx, 1', '  call classify', '  ...', '  .section .text.unlikely', 'main.cold:', '.L5:', '  mov r12d, 1000000            # default n: never ran', '  jmp .L2', '  .section .text.hot', 'classify:', '  ...'];
  const NOPGOASM = ['main:                          # plain -O2', '  sub rsp, 8', '  mov r8d, 1000000', '  cmp edi, 1', '  jg .L13                      # taken in training!', '.L5:', '  xor ecx, ecx', '  ...', '.L7:                           # the hot loop', '  call classify', '  ...', '.L13:                          # parse argv[1]', '  call __isoc23_strtol@PLT', '  ...', '  jg .L5                       # taken: jump back'];

  // ===== step 5: inlining with a profile (illustrative call graph) =====
  const CG = [['parse_args', 1, 40], ['classify', 1000000, 18], ['log_error', 0, 30], ['print_report', 1, 25], ['hash', 250000, 22]];

  // ===== step 6: sampling profile =====
  const TRUE = [['classify', 0.62, COL[1]], ['hash', 0.21, COL[0]], ['main loop', 0.12, COL[2]], ['parse_args', 0.03, COL[4]], ['print_report', 0.02, COL[5]]];

  Course.register({
    id: 'pgo',
    state: () => ({ lto: false, ls: -1, mods: 8, thin: 'thin', edit: false, pg: 0, cnt: 0, pgo: false, tok: -1, bud: 40, prof: false, rate: 3, samp: null, bolt: false }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'The wall between files', tag: 'Concept',
        body: `<p>Remember <a href="#/linking">separate compilation</a>? While compiling <code>main.c</code>, gcc cannot see inside <code>square()</code>, so it must emit a real <code>call</code>, and it must load <code>scale</code> from memory. <b>Link-time optimization</b> (LTO) keeps the compiler's IR in the object files and runs the optimiser again at link time, over the <b>whole program</b>.</p>
               <p>Knock down the wall.</p>`,
        note: ['Real, on this machine', '<code>gcc -O2 -flto -c main.c</code> produced an object whose <code>.text</code> is <b>0 bytes</b>: it holds only <code>.gnu.lto_*</code> sections with GIMPLE IR. Machine code is generated at link time.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const L = st.lto;
            let s = '';
            const fbox = (x, name, lines) => { s += `<rect class="bx" x="${x}" y="20" width="250" height="118" rx="12"/><text class="mb" x="${x + 14}" y="44">${name}</text>`; lines.forEach((l, i) => s += `<text class="s" x="${x + 14}" y="${66 + i * 17}" style="fill:var(--ink)">${esc(l)}</text>`); };
            fbox(20, 'main.c', ['extern int scale;', 'int square(int x);', 'int main(void) {', '  int r = square(5) * scale;', '  printf("%d\\n", r); }']);
            fbox(410, 'math.c', ['int scale = 3;', 'int square(int x) {', '  return x * x;', '}']);
            if (!L) s += `<rect x="318" y="10" width="44" height="138" rx="4" fill="var(--bad)" opacity=".85"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M318 ${10 + i * 23}h44" stroke="#fff" stroke-width="2" opacity=".6"/>`).join('')}<text class="s mid" x="340" y="166" style="fill:var(--bad)">compiled separately</text>`;
            else s += `<path class="ed ac" d="M274 78H406" marker-end="url(#advAa)" marker-start="url(#advAa)"/><text class="s mid" x="340" y="70" style="fill:var(--accent)">one program</text>`;
            s += `<text class="h" x="20" y="198">${L ? 'WHAT THE LINK-TIME OPTIMISER DOES' : 'WHAT gcc -O2 CAN DO WITH main.c ALONE'}</text>`;
            const items = L ? LSTEPS : [['call square', 'body unknown: a real call'], ['load scale from memory', 'its value is unknown'], ['multiply at run time', 'square(5) * scale']];
            items.forEach(([t, d], i) => { const y = 210 + i * 36, on = L ? i <= st.ls : true;
              s += `<g class="${L && i === st.ls ? 'pop' : ''}" opacity="${on ? 1 : 0.3}"><rect class="bx ${L ? (on ? 'ac' : '') : 'bad'}" x="20" y="${y}" width="640" height="30" rx="8"/><text class="m" x="34" y="${y + 20}">${L ? (on ? '✓ ' : '· ') : '✗ '}${esc(t)}</text><text class="s" x="300" y="${y + 20}">${esc(d)}</text></g>`; });
            api.svg(SVG(680, 400, s)); api.refresh();
          };
          const o = ov(api, `<button class="sbtn" data-a="off">gcc -O2 (separate)</button><button class="sbtn pri" data-a="on">gcc -O2 -flto</button>`, a => {
            T.clear(); st.lto = a === 'on'; st.ls = -1; draw();
            if (st.lto) T.every(650, () => { if (st.ls >= LSTEPS.length - 1) { T.clear(); api.toast('main shrank from 11 to 7 instructions: <b>printf(75)</b>'); return; } st.ls++; draw(); });
          });
          draw();
        },
        code: st => { const L = st.lto ? LTO : NOLTO; return { title: st.lto ? 'objdump -d: gcc -O2 -flto (real)' : 'objdump -d: gcc -O2, no LTO (real)', lines: [sh(st.lto ? '$ gcc -O2 -flto -c main.c math.c && gcc -O2 -flto main.o math.o' : '$ gcc -O2 -c main.c math.c && gcc -O2 main.o math.o'), '', ...L.map(l => l.startsWith('#') ? `<span class="c">${esc(l)}</span>` : asm(l))], hl: st.lto ? [4] : [5, 6] }; },
        panel: st => ({ title: st.lto ? 'With LTO' : 'Without LTO', rows: [{ k: 'Instructions in main', v: st.lto ? 7 : 11, hl: true }, { k: 'Calls to square', v: st.lto ? 0 : 1 }, { k: 'Loads of scale', v: st.lto ? 0 : 1 }, { k: 'square() in binary', v: st.lto ? 'deleted' : 'yes' }], foot: 'Same source, same flags except <code>-flto</code>. The result is printed as 75 either way.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Full LTO vs ThinLTO', tag: 'Play',
        body: `<p>Whole-program optimisation has a cost: merging every module into one giant IR is slow, single-threaded and memory-hungry. <b>ThinLTO</b> (LLVM, 2016) keeps modules separate: a fast <b>thin link</b> reads small per-module <b>summaries</b> and decides which functions each module should <b>import</b>; then the modules are optimised <b>in parallel</b>.</p>
               <p>Grow the program and compare.</p>`,
        note: ['GCC does this too', 'GCC\'s LTO (WHOPR) runs a serial whole-program analysis (WPA), then optimises partitions in parallel: <code>-flto=auto</code> uses all cores. Clang: <code>-flto</code> is full LTO, <code>-flto=thin</code> is ThinLTO, which also caches results for fast incremental builds.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const M = st.mods, cores = 4, thin = st.thin === 'thin', U = 22;
            let s = `<text class="h" x="20" y="22">LINK STEP ON 4 CORES · ${M} modules${st.edit ? ' · after editing ONE file' : ''}</text>`;
            const bars = [];
            if (!thin) { const merge = 0.25 * M, opt = 0.9 * M; bars.push([0, 0, merge, 'merge IR', COL[3]], [0, merge, opt, 'optimise (1 thread)', COL[1]]); }
            else { const tl = 0.08 * M; bars.push([0, 0, tl, 'thin link', COL[4]]); const jobs = st.edit ? 1 + Math.min(2, M - 1) : M; const end = [tl, tl, tl, tl]; for (let j = 0; j < jobs; j++) { const c = end.indexOf(Math.min(...end)); bars.push([c, end[c], 1.05, 'm' + j, COL[(j % 3) + 0]]); end[c] += 1.05; } }
            if (!thin && st.edit) bars.forEach(b => b[3] += ' (all again)');
            const total = Math.max(...bars.map(b => b[1] + b[2]));
            const sc = 30;
            for (let c = 0; c < cores; c++) { const y = 40 + c * 44; s += `<text class="s" x="20" y="${y + 22}">core ${c}</text><rect x="80" y="${y}" width="580" height="34" rx="6" fill="var(--panel2)" stroke="var(--line)"/>`; }
            bars.forEach(([c, t0, d, lab, col], i) => { const y = 40 + c * 44, x = 80 + t0 * sc, w = Math.max(3, d * sc - 2);
              s += `<g class="pop" style="animation-delay:${i * 0.02}s"><rect x="${x}" y="${y + 3}" width="${w}" height="28" rx="5" fill="${col}" opacity=".88"/>${w > 40 ? `<text class="s" x="${x + 6}" y="${y + 21}" style="fill:#fff">${esc(lab.length * 6 > w ? lab.slice(0, Math.floor(w / 6.5)) : lab)}</text>` : ''}</g>`; });
            s += `<text class="m" x="80" y="230">link time ≈ ${total.toFixed(1)} units ${thin ? '' : '(one core busy, three idle)'}</text>`;
            // import picture
            s += `<text class="h" x="20" y="270">${thin ? 'THINLTO: EACH MODULE IMPORTS ONLY WHAT IT NEEDS' : 'FULL LTO: ONE MERGED MODULE'}</text>`;
            const show = Math.min(M, 8);
            for (let i = 0; i < show; i++) { const x = 20 + i * 80;
              s += `<rect x="${x}" y="284" width="68" height="40" rx="8" fill="${thin ? 'var(--panel)' : COL[3]}" stroke="${thin ? 'var(--line)' : COL[3]}" opacity="${thin ? 1 : 0.8}"/><text class="s mid" x="${x + 34}" y="308" style="fill:${thin ? 'var(--ink)' : '#fff'}">m${i}.o</text>`;
              if (thin && i > 0) s += `<path class="ed ac" d="M${x - 46} 326C${x - 40} 346 ${x + 10} 346 ${x + 20} 328" marker-end="url(#advAa)"/>`; }
            if (thin) s += `<text class="s" x="20" y="362">arrows: a function imported (copied) for inlining, chosen from the summaries</text>`;
            else s += `<rect x="16" y="280" width="${show * 80 - 4}" height="48" rx="10" fill="none" stroke="var(--bad)" stroke-width="2" stroke-dasharray="6 4"/><text class="s" x="20" y="348">everything in one IR: best whole-program view, slowest build</text>`;
            api.svg(SVG(680, 376, s)); api.refresh();
          };
          const ctl = () => `<button class="sbtn ${st.thin === 'full' ? 'pri' : ''}" data-a="full">Full LTO</button><button class="sbtn ${st.thin === 'thin' ? 'pri' : ''}" data-a="thin">ThinLTO</button><button class="sbtn ${st.edit ? 'pri' : ''}" data-a="edit">✎ edit one file</button><span class="slider">modules <input type="range" min="4" max="16" value="${st.mods}" data-k><b>${st.mods}</b></span>`;
          const wire = () => { const i = o.querySelector('[data-k]'); i.oninput = () => { st.mods = +i.value; i.nextElementSibling.textContent = st.mods; draw(); }; };
          const o = ov(api, ctl(), a => { if (a === 'edit') st.edit = !st.edit; else st.thin = a; o.innerHTML = ctl(); wire(); draw(); if (a === 'edit' && st.edit && st.thin === 'thin') api.toast('ThinLTO rebuilds only the edited module and its importers'); });
          wire(); draw();
        },
        code: st => ({ title: 'The real flags', lines: ['# GCC (this machine)', '$ gcc -O2 -flto=auto -c *.c', '$ gcc -O2 -flto=auto *.o -o app', '$ readelf -S main.o | grep lto     # real output, trimmed', '  .gnu.lto_main.0.61b1eb9a231d4f1e', '  .gnu.lto_.symtab.61b1eb9a231d4f1e', '  .gnu.lto_.opts', '', '# Clang / LLVM', '$ clang -O2 -flto=full -c *.c && clang -flto=full *.o', '$ clang -O2 -flto=thin -c *.c && clang -flto=thin -fuse-ld=lld *.o'].map(l => l.startsWith('$') ? sh(l) : l.startsWith('#') ? `<span class="c">${esc(l)}</span>` : esc(l)), hl: st.thin === 'thin' ? [10] : [9] }),
        panel: st => ({ title: st.thin === 'thin' ? 'ThinLTO' : 'Full LTO', rows: [{ k: 'Parallel?', v: st.thin === 'thin' ? 'yes, per module' : 'no (LLVM full LTO)', hl: true }, { k: 'Memory', v: st.thin === 'thin' ? 'one module at a time' : 'whole program at once' }, { k: 'Incremental rebuild', v: st.thin === 'thin' ? 'only affected modules' : 'redo everything' }, { k: 'Optimisation quality', v: st.thin === 'thin' ? 'close to full' : 'best' }], foot: 'Bar lengths are illustrative, not measured. Chrome, Android and many large C++ codebases ship with ThinLTO.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'PGO: measure, then compile', tag: 'Play',
        body: `<p>A compiler guesses which branch is likely. <b>Profile-guided optimization</b> (PGO) replaces guesses with facts in three steps: build with <b>counters</b> on every branch, <b>run</b> the program on typical input, then <b>rebuild</b> using the counts.</p>
               <p>Do the three steps. This is a real experiment: the counts are what gcc recorded.</p>`,
        note: ['Training data matters', 'The profile only knows what your training run did. Here the training run passed an argument, so the "no argument" path counts as cold. Train on input that looks like production, or PGO can make the real workload slower.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const P = st.pg, c = st.cnt, N = 1000000;
            let s = '';
            [['1', 'build -fprofile-generate'], ['2', 'run ./p_gen 1000000'], ['3', 'rebuild -fprofile-use']].forEach(([n, t], i) => { const x = 20 + i * 220;
              s += `<rect class="bx ${P > i + 1 || (P === 3 && i === 2) ? 'ac' : P === i + 1 ? 'hi' : ''}" x="${x}" y="16" width="200" height="44" rx="10"/><text class="mb" x="${x + 12}" y="43">${n}</text><text class="s" x="${x + 30}" y="43" style="fill:var(--ink)">${t}</text>`; if (i < 2) s += `<path class="ed" d="M${x + 202} 38H${x + 218}" marker-end="url(#advA)"/>`; });
            // CFG with counters
            const hot = P === 3, k = v => Math.round(v * c).toLocaleString('en-US');
            const node = (x, y, w, t, cnt, cls) => s += `<rect class="bx ${cls}" x="${x}" y="${y}" width="${w}" height="40" rx="9"/><text class="m" x="${x + 12}" y="${y + 25}">${t}</text>${P >= 2 ? `<text class="m end" x="${x + w - 6}" y="${y >= 360 ? y + 56 : y - 5}" style="fill:var(--on);font-size:12px">${cnt}</text>` : ''}`;
            const edge = (d, cnt0, hotE) => s += `<path class="ed ${hot ? (hotE ? 'hi' : 'dash') : ''}" d="${d}" marker-end="url(#${hot && hotE ? 'advAh' : 'advA'})"/>`;
            node(30, 84, 200, 'main', k(1), hot ? 'hi' : '');
            node(30, 164, 200, 'argc > 1 ?', k(1), hot ? 'hi' : '');
            node(262, 124, 180, 'atoi(argv[1])', k(1), hot ? 'hi' : ''); node(262, 204, 180, 'n = 1000000', k(0), hot ? 'bad' : '');
            node(30, 290, 200, 'loop: classify(i)', k(N), hot ? 'hi' : '');
            node(470, 290, 190, 'x < 0 ?', k(N), hot ? 'hi' : ''); node(470, 360, 90, 'ret -1', k(0), hot ? 'bad' : ''); node(570, 360, 90, 'x % 7', k(N), hot ? 'hi' : '');
            edge('M130 124V160', 1, true); edge('M232 180C246 180 246 144 258 144', 1, true); edge('M232 188C246 188 246 224 258 224', 0, false);
            edge('M444 144C490 144 490 262 236 300', 1, true); edge('M352 246C352 280 300 306 236 308', 0, false); edge('M232 316H466', 1, true); edge('M515 332V356', 0, false); edge('M615 332V356', 1, true);
            if (P >= 2) s += `<text class="s" x="30" y="370">orange numbers: counter values from p.gcda</text>`;
            if (hot) s += `<text class="s" x="30" y="388" style="fill:var(--on)">thick = hot · dashed red = never executed (cold)</text>`;
            api.svg(SVG(680, 424, s)); api.refresh();
          };
          const ctl = () => `<button class="sbtn ${st.pg === 1 ? 'pri' : ''}" data-a="1">① Instrument</button><button class="sbtn ${st.pg === 2 ? 'pri' : ''}" data-a="2">② Train</button><button class="sbtn ${st.pg === 3 ? 'pri' : ''}" data-a="3">③ Rebuild</button><button class="sbtn" data-a="0">↺</button>`;
          const o = ov(api, ctl(), a => {
            T.clear(); const n = +a; if (n === 2 || (n === 3 && st.pg < 2)) { st.pg = 2; st.cnt = 0; o.innerHTML = ctl(); let f = 0; T.every(40, () => { f++; st.cnt = Math.min(1, (f / 40) ** 2); draw(); if (f >= 40) { T.clear(); if (n === 3) { st.pg = 3; o.innerHTML = ctl(); draw(); } } }); return; }
            st.pg = n; if (n < 2) st.cnt = 0; else st.cnt = 1; o.innerHTML = ctl(); draw();
          });
          draw();
        },
        code: st => {
          if (st.pg <= 1) return { title: st.pg ? 'What instrumentation adds (real)' : 'p.c, the program we profile', lines: st.pg ? INSTR.map(asm) : PC.map(src), hl: st.pg ? [6] : [1, 9] };
          if (st.pg === 2) return { title: 'Training run (real)', lines: [sh('$ gcc -O2 -fprofile-generate -c p.c -o p.o'), sh('$ gcc -fprofile-generate p.o -o p_gen'), sh('$ ./p_gen 1000000'), '2999997', sh('$ ls *.gcda'), 'p.gcda          <span class="c"># the counters, written at exit</span>'], hl: [5] };
          return { title: 'Rebuild with the profile (real)', lines: [sh('$ gcc -O2 -fprofile-use -S p.c'), '', ...PC.map(src)], hl: [3, 8, 9, 10] };
        },
        panel: st => ({ title: ['Not started', 'Instrumented build', 'Training run', 'Profile used'][st.pg], rows: [{ k: 'classify() calls', v: st.pg >= 2 ? Math.round(1e6 * st.cnt).toLocaleString('en-US') : '?' }, { k: 'x < 0 taken', v: st.pg >= 2 ? '0' : '?', hl: st.pg >= 2 }, { k: 'no-argument path', v: st.pg >= 2 ? '0 (cold)' : '?' }, { k: 'Instrumented speed', v: 'slower: every branch counts' }], foot: 'Next step: what gcc actually did with these counts.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Hot and cold layout', tag: 'Play',
        body: `<p>With counts, the compiler lays out code so the <b>hot path falls straight through</b>: no taken jumps, fewer cache lines. Code that never ran is moved far away into <code>.text.unlikely</code>, and hot functions are grouped in <code>.text.hot</code>.</p>
               <p>Run the training path through both layouts.</p>`,
        note: ['Look for .cold', 'In the real PGO build, gcc split <code>main</code> in two: <code>main</code> in <code>.text.startup</code> and <code>main.cold</code> in <code>.text.unlikely</code>. You will see <code>foo.cold</code> symbols in many distro binaries, a sign of PGO or of <code>__builtin_expect</code> hints.'],
        scene(api) {
          const st = api.st, T = timers(api);
          let tok = -1, jumps = [0, 0];
          const draw = () => {
            let s = '';
            [[LAY0, PATH0, 'plain -O2', 20], [LAY1, ['A', 'E', 'B', 'C', 'D'], 'with -fprofile-use', 360]].forEach(([lay, path, ttl, X], col) => {
              s += `<text class="h" x="${X}" y="22">${ttl.toUpperCase()}</text>`;
              let y = 34; const pos = {};
              lay.forEach(([id, t, n, kind]) => { const h = n * 5 + 14; pos[id] = [y, h];
                const cur = tok >= 0 && path[Math.min(tok, path.length - 1)] === id;
                s += `<rect class="bx ${cur ? 'hi' : ''}" x="${X}" y="${y}" width="300" height="${h}" rx="7" style="${!cur ? (kind === 'cold' ? 'fill:color-mix(in srgb,#4d8dff 14%,var(--panel));stroke:#4d8dff' : 'fill:color-mix(in srgb,var(--on) 12%,var(--panel));stroke:var(--on)') : ''}"/><text class="m" x="${X + 12}" y="${y + h / 2 + 5}" style="font-size:12px">${id} · ${esc(t)}</text><text class="s end" x="${X + 290}" y="${y + h / 2 + 5}">${n} ins</text>`;
                if (id === 'X') s += `<text class="s" x="${X}" y="${y - 4}" style="fill:#4d8dff">far away ↓</text>`;
                y += h + (lay[lay.indexOf(lay.find(l => l[0] === id)) + 1] && lay[lay.indexOf(lay.find(l => l[0] === id)) + 1][0] === 'X' ? 26 : 4); });
              // taken jumps on the hot path
              for (let i = 0; i + 1 < path.length; i++) { const a = lay.findIndex(l => l[0] === path[i]), b = lay.findIndex(l => l[0] === path[i + 1]); if (b !== a + 1) { const [ya, ha] = pos[path[i]], [yb, hb] = pos[path[i + 1]], on = tok > i;
                s += `<path class="ed ${on ? 'hi' : 'bad'}" d="M${X + 300} ${ya + ha / 2}C${X + 330 + i * 4} ${ya + ha / 2} ${X + 330 + i * 4} ${yb + hb / 2} ${X + 304} ${yb + hb / 2}" marker-end="url(#${on ? 'advAh' : 'advAb'})"/>`; } }
              const nj = path.reduce((a, p, i) => a + (i + 1 < path.length && lay.findIndex(l => l[0] === path[i + 1]) !== lay.findIndex(l => l[0] === p) + 1 ? 1 : 0), 0);
              s += `<text class="m" x="${X}" y="${y + 18}" style="fill:${nj ? 'var(--bad)' : 'var(--accent)'}">${nj} taken jump${nj === 1 ? '' : 's'} on the hot path</text>`;
            });
            s += `<text class="s" x="20" y="404">orange = ran in training · blue = never ran · (loop back-edge not counted)</text>`;
            api.svg(SVG(680, 414, s)); api.refresh();
          };
          const run = () => { T.clear(); tok = 0; draw(); T.every(600, () => { tok++; draw(); if (tok >= 5) { T.clear(); tok = -1; T.after(800, draw); } }); };
          ov(api, `<button class="sbtn pri" data-a="run">▶ Follow the training path</button>`, run);
          draw();
        },
        code: st => ({ title: 'Real gcc 16 output, simplified', lines: [...NOPGOASM.map(asm), '', ...PGOASM.map(asm)], hl: [4, 14, NOPGOASM.length + 1 + 4, NOPGOASM.length + 1 + 13, NOPGOASM.length + 1 + 14] }),
        panel: () => ({ title: 'What PGO changed in p.c', rows: [{ k: 'Taken jumps, hot path', v: '2 → 0', hl: true }, { k: 'Cold blocks', v: 'moved to main.cold' }, { k: 'classify()', v: 'placed in .text.hot' }, { k: 'Source changes', v: 'none' }], foot: 'Block sizes are instruction counts from the real assembly. Fall-through branches are cheaper for the front end of the CPU, and hot code packed together uses fewer i-cache lines and pages.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Profiles steer inlining', tag: 'Play',
        body: `<p>Inlining costs code size, so compilers ration it with a <b>budget</b>. Without a profile they mostly inline <b>small</b> functions. With a profile they spend the budget on <b>hot call sites</b>, and optimise cold code for size instead.</p>
               <p>Change the budget and switch the profile on.</p>`,
        note: ['Honest numbers', 'Published PGO gains for large applications (browsers, compilers, databases, Python) are often around 10%, sometimes more, sometimes close to zero. It depends on how branchy the code is and how well the training run matches real use. Measure.'],
        scene(api) {
          const st = api.st;
          const plan = () => { const order = CG.map((c, i) => ({ n: c[0], calls: c[1], size: c[2], i })).sort((a, b) => st.prof ? b.calls - a.calls : a.size - b.size); let left = st.bud; const inl = new Set(); order.forEach(c => { if (st.prof && c.calls === 0) return; if (c.size <= left) { inl.add(c.n); left -= c.size; } }); return inl; };
          const draw = () => {
            const inl = plan(); let s = '';
            s += `<rect class="bx ac" x="20" y="150" width="140" height="56" rx="12"/><text class="mb mid" x="90" y="183">main</text>`;
            CG.forEach(([n, calls, size], i) => { const y = 20 + i * 76, on = inl.has(n), w = Math.max(3, Math.log10(calls + 1) * 30);
              s += `<path class="ed ${on ? 'ac' : ''}" d="M164 178C250 178 250 ${y + 28} 336 ${y + 28}" style="stroke-width:${Math.min(7, 1.5 + w / 30)}"/>`;
              s += `<text class="s end" x="400" y="${y + 6}" style="fill:var(--on)">${calls.toLocaleString('en-US')} call${calls === 1 ? '' : 's'}</text>`;
              s += `<rect class="bx ${on ? 'ac' : ''}" x="340" y="${y + 12}" width="${230 + size * 2}" height="38" rx="10"/><text class="m" x="352" y="${y + 36}">${n}</text><text class="s end" x="${560 + size * 2}" y="${y + 36}">${size} ins${on ? ' · inlined ✓' : ''}</text>`; });
            const used = CG.filter(c => inl.has(c[0])).reduce((a, c) => a + c[2], 0), saved = CG.filter(c => inl.has(c[0])).reduce((a, c) => a + c[1], 0);
            s += `<text class="m" x="20" y="404">budget used ${used}/${st.bud} · calls removed: ${saved.toLocaleString('en-US')} of 1,250,002</text>`;
            api.svg(SVG(680, 418, s)); api.refresh();
          };
          const ctl = () => `<span class="slider">inline budget <input type="range" min="10" max="120" step="5" value="${st.bud}" data-k><b>${st.bud}</b></span><button class="sbtn ${st.prof ? 'pri' : ''}" data-a="p">${st.prof ? 'profile: ON' : 'profile: OFF'}</button>`;
          const wire = () => { const i = o.querySelector('[data-k]'); i.oninput = () => { st.bud = +i.value; i.nextElementSibling.textContent = st.bud; draw(); }; };
          const o = ov(api, ctl(), () => { st.prof = !st.prof; o.innerHTML = ctl(); wire(); draw(); if (st.prof) api.toast('Budget goes to the <b>hottest</b> call sites'); });
          wire(); draw();
        },
        code: () => ({ title: 'Ways to give the compiler hints', lines: [src('// 1. a full profile (best): -fprofile-use'), '', src('// 2. hand-written hints'), src('if (__builtin_expect(x < 0, 0))   // "unlikely"'), src('    return -1;'), src('if (x < 0) [[unlikely]]          // C++20 / C23 style'), src('    return -1;'), '', src('// 3. attributes'), src('__attribute__((hot))  int classify(int x);'), src('__attribute__((cold)) void log_error(const char *);')], hl: [0] }),
        panel: st => ({ title: st.prof ? 'Profile-guided' : 'Size heuristic', rows: [{ k: 'Strategy', v: st.prof ? 'hottest first' : 'smallest first' }, { k: 'log_error (0 calls)', v: st.prof ? 'never inlined: cold' : 'maybe, it is small' }, { k: 'Budget', v: st.bud + ' instructions', hl: true }], foot: 'A toy call graph with made-up sizes; real inliners weigh many more factors.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Sampling PGO and BOLT', tag: 'Deep dive',
        body: `<p>Instrumented builds are slow and awkward to run in production. <b>Sampling PGO</b> (AutoFDO, Google) instead interrupts a normal optimised binary thousands of times a second with <code>perf</code> and records <b>where</b> it was. <b>BOLT</b> (Meta) goes one step further: it rewrites the <b>final linked binary</b>, reordering blocks and functions from such samples.</p>
               <p>Sample the program, then let BOLT reorder it.</p>`,
        note: ['How good is it?', 'Samples are statistical, so profiles are a bit less exact than instrumentation, but they come from real traffic. BOLT\'s 2019 paper reported several percent speed-up on top of PGO + LTO for Meta\'s large server binaries. Both ship in LLVM today.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const S = st.samp || TRUE.map(() => 0), tot = S.reduce((a, b) => a + b, 0);
            let s = `<text class="h" x="20" y="22">TRUE TIME SHARE vs SAMPLES (${tot} samples)</text>`;
            TRUE.forEach(([n, p, c], i) => { const y = 36 + i * 40, est = tot ? S[i] / tot : 0;
              s += `<text class="m" x="20" y="${y + 20}">${n}</text><rect x="150" y="${y + 2}" width="${p * 300}" height="12" rx="3" fill="var(--line)"/><rect x="150" y="${y + 16}" width="${Math.max(1, est * 300)}" height="12" rx="3" fill="${c}"/><text class="s" x="${160 + Math.max(p, est) * 300}" y="${y + 24}">${Math.round(p * 100)}% true · ${Math.round(est * 100)}% sampled</text>`; });
            // binary layout
            const lay = st.bolt ? TRUE.slice().sort((a, b) => b[1] - a[1]) : [TRUE[3], TRUE[0], TRUE[4], TRUE[2], TRUE[1]];
            s += `<text class="h" x="20" y="254">.text LAYOUT ${st.bolt ? '(after llvm-bolt)' : '(as linked)'}</text>`;
            let x = 20; lay.forEach(([n, p, c], i) => { const filler = st.bolt ? 0 : 50; const w = 40 + p * 300; s += `<g class="${st.bolt ? 'pop' : ''}" style="animation-delay:${i * 0.07}s"><rect x="${x}" y="262" width="${w}" height="40" rx="6" fill="${c}" opacity=".88"/><text class="s" x="${x + 6}" y="286" style="fill:#fff">${n.length * 6.5 < w - 8 ? n : n.slice(0, Math.floor((w - 8) / 6.5))}</text></g>`; x += w + 4; if (!st.bolt && i < lay.length - 1) { s += `<rect x="${x}" y="262" width="${filler - 8}" height="40" rx="6" fill="var(--panel2)" stroke="var(--line)" stroke-dasharray="4 3"/><text class="s mid" x="${x + (filler - 8) / 2}" y="286">cold</text>`; x += filler - 4; } });
            if (st.bolt) s += `<rect x="${x}" y="262" width="${Math.max(30, 660 - x)}" height="40" rx="6" fill="var(--panel2)" stroke="var(--line)" stroke-dasharray="4 3" class="pop"/><text class="s" x="${x + 6}" y="286">cold</text>`;
            s += `<text class="s" x="20" y="326">${st.bolt ? 'hot functions packed together; cold code split out to the end' : 'hot functions scattered between cold code'}</text>`;
            api.svg(SVG(680, 340, s)); api.refresh();
          };
          const sample = () => { T.clear(); st.samp = TRUE.map(() => 0); let n = 0; T.every(30, () => { for (let k = 0; k < 3; k++) { let r = Math.random(), i = 0; while (i < TRUE.length - 1 && r > TRUE[i][1]) { r -= TRUE[i][1]; i++; } st.samp[i]++; } n += 3; draw(); if (n >= 600) T.clear(); }); };
          ov(api, `<button class="sbtn pri" data-a="s">▶ perf record (sample)</button><button class="sbtn ${st.bolt ? 'pri' : ''}" data-a="b">⚡ llvm-bolt</button>`, (a, b) => { if (a === 's') sample(); else { st.bolt = !st.bolt; b.classList.toggle('pri', st.bolt); draw(); if (st.bolt) api.toast('Binary rewritten: <b>hot code first</b>'); } });
          draw();
        },
        code: st => ({ title: 'Workflow (from the AutoFDO and BOLT docs)', lines: ['# sampling PGO (AutoFDO) with clang', '$ perf record -b -e cycles:u ./app          # -b: branch records (LBR)', '$ create_llvm_prof --binary=./app --profile=perf.data --out=app.prof', '$ clang -O2 -fprofile-sample-use=app.prof app.c -o app', '', '# BOLT: optimise the linked binary', '$ clang -O2 -Wl,--emit-relocs app.c -o app', '$ perf record -e cycles:u -j any,u -- ./app', '$ perf2bolt -p perf.data -o perf.fdata ./app', '$ llvm-bolt ./app -o app.bolt -data=perf.fdata \\', '    -reorder-blocks=ext-tsp -reorder-functions=hfsort -split-functions'].map(l => l.startsWith('$') ? sh(l) : l.startsWith('#') ? `<span class="c">${esc(l)}</span>` : esc(l)), hl: st.bolt ? [9, 10] : [1, 2, 3] }),
        panel: st => ({ title: 'Instrumented vs sampled', rows: [{ k: 'Instrumented PGO', sub: '-fprofile-generate', v: 'exact, slow run' }, { k: 'Sampling (AutoFDO)', sub: 'perf, LBR', v: '~1% overhead, real traffic', hl: !st.bolt }, { k: 'BOLT', sub: 'post-link', v: 'reorders the binary', hl: st.bolt }], foot: 'The sampler here is simulated with random draws from the true shares; more samples, closer bars. perf is not installed on this machine, so the commands were not run.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>LTO lifts the wall between files so the optimiser sees the whole program; ThinLTO makes that scale. PGO feeds real execution counts back into layout, branch and inlining decisions, and sampling plus BOLT bring it to production binaries. Last stop: <b>debug info and debuggers</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Why could gcc -O2 not inline <code>square()</code> without LTO?', o: ['It was too big', 'It was in another file, which gcc never saw while compiling main.c', 'Inlining is off at -O2', 'square was static'], a: 1, why: 'Each file is compiled alone; LTO re-optimises at link time with every file\'s IR.' },
          { q: 'In PGO, what does the training run produce?', o: ['A faster binary directly', 'Counter data (.gcda / .profdata) for the next build', 'Debug symbols', 'A list of bugs'], a: 1, why: 'The instrumented binary writes its counts; the rebuild uses them.' },
          { q: 'BOLT works on…', o: ['the source code', 'LLVM IR', 'the final linked binary, using profile samples', 'the parser'], a: 2, why: 'BOLT is a post-link optimiser: it rewrites machine code layout.' },
        ],
        scene(api) {
          let s = '';
          [['source', 20], ['compile', 150], ['link (LTO)', 280], ['binary', 410], ['BOLT', 540]].forEach(([n, x], i) => { s += `<rect class="bx ${i === 2 || i === 4 ? 'ac' : ''}" x="${x}" y="80" width="116" height="52" rx="10"/><text class="mb mid" x="${x + 58}" y="111">${n}</text>`; if (i < 4) s += `<path class="ed" d="M${x + 118} 106H${x + 128}" marker-end="url(#advA)"/>`; });
          s += `<path class="ed hi" d="M468 136C468 210 208 210 208 138" marker-end="url(#advAh)"/><text class="s mid" x="338" y="220" style="fill:var(--on)">profile from training / production runs (PGO)</text>`;
          api.svg(SVG(680, 250, s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'LTO', sub: '-flto', v: 'whole program' }, { k: 'ThinLTO', sub: 'summaries + imports', v: 'parallel' }, { k: 'PGO', sub: 'generate → train → use', v: 'real counts' }, { k: 'Layout', sub: 'hot / cold', v: '.text.unlikely' }, { k: 'AutoFDO, BOLT', sub: 'sampling', v: 'production' }], foot: 'Next up: <b>Debug info &amp; debuggers</b>.' }),
      },
    ],
  });
})();
