// Lesson · Debug Info & Debuggers (Compiler Craft · Advanced Topics)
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

  // ===== real data: gcc 16 -g, e.c, non-PIE, objdump + readelf --debug-dump =====
  const SRC = ['#include <stdio.h>', '__attribute__((noinline))', 'int area(int w, int h) {', '    int a = w * h;', '    int b = a + 10;', '    return b * 2;', '}', 'int main(int argc, char **argv) {', '    int r = area(argc + 2, 4);', '    printf("%d\\n", r);', '    return 0;', '}'];
  // [address, instruction, source line]
  const O0 = [[0x401136, 'push rbp', 3], [0x401137, 'mov rbp,rsp', 3], [0x40113a, 'mov [rbp-0x14],edi', 3], [0x40113d, 'mov [rbp-0x18],esi', 3], [0x401140, 'mov eax,[rbp-0x14]', 4], [0x401143, 'imul eax,[rbp-0x18]', 4], [0x401147, 'mov [rbp-0x8],eax', 4], [0x40114a, 'mov eax,[rbp-0x8]', 5], [0x40114d, 'add eax,0xa', 5], [0x401150, 'mov [rbp-0x4],eax', 5], [0x401153, 'mov eax,[rbp-0x4]', 6], [0x401156, 'add eax,eax', 6], [0x401158, 'pop rbp', 7], [0x401159, 'ret', 7],
    [0x40115a, 'push rbp', 8], [0x40115b, 'mov rbp,rsp', 8], [0x40115e, 'sub rsp,0x20', 8], [0x401162, 'mov [rbp-0x14],edi', 8], [0x401165, 'mov [rbp-0x20],rsi', 8], [0x401169, 'mov eax,[rbp-0x14]', 9], [0x40116c, 'add eax,0x2', 9], [0x40116f, 'mov esi,0x4', 9], [0x401174, 'mov edi,eax', 9], [0x401176, 'call 401136 <area>', 9], [0x40117b, 'mov [rbp-0x4],eax', 9], [0x40117e, 'mov eax,[rbp-0x4]', 10], [0x401181, 'mov esi,eax', 10], [0x401183, 'mov edi,0x402004', 10], [0x401188, 'mov eax,0x0', 10], [0x40118d, 'call 401030 <printf@plt>', 10], [0x401192, 'mov eax,0x0', 11], [0x401197, 'leave', 12], [0x401198, 'ret', 12]];
  const O2 = [[0x401040, 'sub rsp,0x8', 9], [0x401044, 'add edi,0x2', 9], [0x401047, 'mov esi,0x4', 9], [0x40104c, 'call 401170 <area>', 9], [0x401051, 'mov edi,0x402004', 10], [0x401056, 'mov esi,eax', 10], [0x401058, 'xor eax,eax', 10], [0x40105a, 'call 401030 <printf@plt>', 10], [0x40105f, 'xor eax,eax', 12], [0x401061, 'add rsp,0x8', 12], [0x401065, 'ret', 12],
    [0x401170, 'imul edi,esi', 4], [0x401173, 'lea eax,[rdi+rdi*1+0x14]', 6], [0x401177, 'ret', 7]];
  const DL0 = [['e.c', 3, '0x401136'], ['e.c', 4, '0x401140'], ['e.c', 5, '0x40114a'], ['e.c', 6, '0x401153'], ['e.c', 7, '0x401158'], ['e.c', 8, '0x40115a'], ['e.c', 9, '0x401169'], ['e.c', 10, '0x40117e'], ['e.c', 11, '0x401192'], ['e.c', 12, '0x401197']];
  const DL2 = [['e.c', 3, '0x401170', 'x'], ['e.c', 4, '0x401170 v1', 'x'], ['e.c', 5, '0x401170 v2', 'x'], ['e.c', 6, '0x401170 v3', 'x'], ['e.c', 4, '0x401170 v4', ''], ['e.c', 6, '0x401173', ''], ['e.c', 7, '0x401177', ''], ['e.c', 8, '0x401040', 'x'], ['e.c', 9, '0x401040 v1', 'x'], ['e.c', 9, '0x401044', ''], ['e.c', 10, '0x401051', 'x'], ['e.c', 10, '0x40105a', ''], ['e.c', 11, '0x40105f', 'x'], ['e.c', 12, '0x40105f v1', '']];

  // ===== variable locations in area() =====
  // O0: each PC index 0..13 of area; O2: 3 instructions
  const LOC0 = { w: 'DW_OP_fbreg -36   → [rbp-0x14]', h: 'DW_OP_fbreg -40   → [rbp-0x18]', a: 'DW_OP_fbreg -24   → [rbp-0x8]', b: 'DW_OP_fbreg -20   → [rbp-0x4]' };
  const val0 = i => ({ w: i >= 3 ? '3' : 'not stored yet', h: i >= 4 ? '4' : 'not stored yet', a: i >= 7 ? '12' : 'garbage (0 here)', b: i >= 10 ? '22' : 'garbage (0 here)' });
  const LOC2 = [
    { w: ['DW_OP_reg5 (rdi)', '3'], h: ['DW_OP_reg4 (rsi)', '4'], a: ['rdi * rsi  (computed, stack_value)', '12'], b: ['rdi * rsi + 10  (computed)', '22'] },
    { w: ['DW_OP_entry_value(rdi)', '<optimized out>'], h: ['DW_OP_reg4 (rsi)', '4'], a: ['DW_OP_reg5 (rdi)', '12'], b: ['rsi * entry_value(rdi) + 10', '<optimized out>'] },
    { w: ['DW_OP_entry_value(rdi)', '<optimized out>'], h: ['DW_OP_reg4 (rsi)', '4'], a: ['DW_OP_reg5 (rdi)', '12'], b: ['rsi * entry_value(rdi) + 10', '<optimized out>'] },
  ];
  const REG2 = [{ rdi: 3, rsi: 4, eax: '?' }, { rdi: 12, rsi: 4, eax: '?' }, { rdi: 12, rsi: 4, eax: 44 }];

  // ===== gdb sessions (real) =====
  const GDB0 = ['$ gdb ./e0        # gcc -g -O0', '(gdb) break area', 'Breakpoint 1 at 0x401140: file e.c, line 4.', '(gdb) run', 'Breakpoint 1, area (w=3, h=4) at e.c:4', '4\t    int a = w * h;', '(gdb) print a', '$1 = 0', '(gdb) next', '5\t    int b = a + 10;', '(gdb) next', '6\t    return b * 2;', '(gdb) next', '7\t}', '(gdb) next', 'main (argc=1, argv=0x7fffffffd318) at e.c:10', '10\t    printf("%d\\n", r);'];
  const GDB2 = ['$ gdb ./e2        # gcc -g -O2', '(gdb) break area', 'Breakpoint 1 at 0x401170: file e.c, line 6.', '(gdb) run', 'Breakpoint 1, area (w=3, h=h@entry=4) at e.c:6', '6\t    return b * 2;', '(gdb) print a', '$1 = 12', '(gdb) next', 'main (argc=<optimized out>, argv=<optimized out>) at e.c:10', '10\t    printf("%d\\n", r);', '', '# a second session: one instruction in', '(gdb) stepi', '0x0000000000401173\t6\t    return b * 2;', '(gdb) print w', '$2 = <optimized out>'];

  // ===== the tiny ptrace debugger (real, compiled and run here) =====
  const MYDBG = ['pid_t pid = fork();', 'if (pid == 0) {                       // child: the program', '    ptrace(PTRACE_TRACEME, 0, 0, 0);', '    execl("./e0", "e0", (char *)0);', '}', 'waitpid(pid, &status, 0);             // stopped at exec', 'uintptr_t addr = 0x401136;            // area, from nm', 'long orig = ptrace(PTRACE_PEEKTEXT, pid, addr, 0);', 'long patched = (orig & ~0xffL) | 0xcc;   // int3', 'ptrace(PTRACE_POKETEXT, pid, addr, patched);', 'ptrace(PTRACE_CONT, pid, 0, 0);', 'waitpid(pid, &status, 0);             // SIGTRAP!', 'ptrace(PTRACE_GETREGS, pid, 0, &r);', 'printf("trap! rip=%llx rdi=%lld rsi=%lld\\n", ...);', 'ptrace(PTRACE_POKETEXT, pid, addr, orig);  // restore', 'r.rip -= 1;                           // back up over int3', 'ptrace(PTRACE_SETREGS, pid, 0, &r);', 'ptrace(PTRACE_CONT, pid, 0, 0);'];
  const BP = [
    { t: 'Program loaded, stopped at exec', hl: [0, 1, 2, 3, 5], b0: '55', who: 'dbg', msg: '' },
    { t: 'Debugger saves byte 55, writes cc (int3)', hl: [7, 8, 9], b0: 'cc', who: 'dbg', msg: 'PTRACE_POKETEXT' },
    { t: 'Program runs main(), calls area()', hl: [10], b0: 'cc', who: 'prog', msg: 'PTRACE_CONT' },
    { t: 'CPU hits int3 → #BP trap → kernel → SIGTRAP', hl: [11], b0: 'cc', who: 'kern', msg: 'SIGTRAP' },
    { t: 'Debugger reads registers: rip=401137 rdi=3 rsi=4', hl: [12, 13], b0: 'cc', who: 'dbg', msg: 'PTRACE_GETREGS' },
    { t: 'Restore 55, rip − 1, continue: prints 44', hl: [14, 15, 16, 17], b0: '55', who: 'prog', msg: 'PTRACE_CONT' },
  ];

  // ===== unwinding =====
  const STK = [[0x7fffffffd1e8, '0x7ffff7c27781', 'return address → libc'], [0x7fffffffd1e0, '0x7fffffffd290', 'saved rbp (libc frame)'], [0x7fffffffd1d8, 'r = ?', 'main local'], [0x7fffffffd1c8, 'argc = 1', 'main local'], [0x7fffffffd1c0, 'argv', 'main local'], [0x7fffffffd1b8, '0x40117b', 'return address → main'], [0x7fffffffd1b0, '0x7fffffffd1e0', 'saved rbp (main)'], [0x7fffffffd1a8, 'a = 12, b = ?', 'area locals (red zone)']];
  const FR0 = [{ f: 'area', pc: '0x40114a', rbp: 0x7fffffffd1b0, cfa: 'rbp+16 = 0x7fffffffd1c0', ra: 0x7fffffffd1b8 }, { f: 'main', pc: '0x40117b', rbp: 0x7fffffffd1e0, cfa: 'rbp+16 = 0x7fffffffd1f0', ra: 0x7fffffffd1e8 }, { f: '__libc_start_call_main', pc: '0x7ffff7c27781', rbp: 0x7fffffffd290, cfa: '(libc .eh_frame)', ra: null }];

  // ===== ASan =====
  const SHADOW_OFF = 0x7fff8000, HEAP = 0x7bc1199e0010;

  Course.register({
    id: 'debuginfo',
    state: () => ({ opt: 0, sel: { k: 'asm', i: 4 }, pc: 4, pc2: 0, lopt: 0, gopt: 0, gl: 0, bp: 0, cpu: 19, stops: 0, tf: false, uw: 0, um: 'cfi', uo: 0, ai: 4, freed: false }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Machine code back to lines', tag: 'Play',
        body: `<p>The CPU only knows addresses. With <code>-g</code>, the compiler also writes <b>DWARF</b> debug info into the binary, including a <b>line table</b>: "address 0x401140 starts line 4". A debugger reads it in both directions: which line is this instruction, and where does this line begin?</p>
               <p>Click an instruction or a source line. Then switch to -O2.</p>`,
        note: ['Where it lives', 'DWARF sits in sections like <code>.debug_line</code>, <code>.debug_info</code> and <code>.debug_loclists</code>. They are not loaded at run time, and <code>strip</code> removes them. Distros ship them separately as "debuginfo" packages, fetched on demand by <b>debuginfod</b>.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const A = st.opt ? O2 : O0, sel = st.sel;
            const selLines = sel.k === 'asm' ? [A[sel.i] && A[sel.i][2]] : [sel.i];
            const selAsm = A.map((x, i) => (sel.k === 'asm' ? i === sel.i : x[2] === sel.i) ? i : -1).filter(i => i >= 0);
            let s = `<text class="h" x="20" y="60">e.c</text><text class="h" x="476" y="60">objdump -d</text>`;
            ['-O0', '-O2'].forEach((t, k) => s += `<g data-id="O:${k}"><rect class="bx ${st.opt === k ? 'acc' : ''}" x="${330 + k * 70}" y="38" width="62" height="28" rx="8"/><text class="mb mid" x="${361 + k * 70}" y="58" style="${st.opt === k ? 'fill:#fff' : ''}">${t}</text></g>`);
            const lh = st.opt ? 22 : 15;
            SRC.forEach((l, i) => { const n = i + 1, y = 72 + i * 26, on = selLines.includes(n), has = A.some(x => x[2] === n);
              s += `<g data-id="L:${n}"><rect class="bx ${on ? 'hi' : ''}" x="16" y="${y}" width="296" height="22" rx="5" style="${!has ? 'opacity:.55' : ''}"/><text class="s" x="24" y="${y + 15}">${n}</text><text class="m" x="44" y="${y + 15}" style="font-size:11px">${esc(l)}</text></g>`; });
            A.forEach(([ad, ins, ln], i) => { const y = 72 + i * lh, on = selAsm.includes(i);
              s += `<g data-id="A:${i}"><rect class="bx ${on ? 'hi' : ''}" x="330" y="${y}" width="336" height="${lh - 2}" rx="4"/><text class="s" x="336" y="${y + lh - 5}" style="font-size:${lh < 16 ? 9.5 : 11}px">${ad.toString(16)}</text><text class="m" x="392" y="${y + lh - 5}" style="font-size:${lh < 16 ? 10 : 11.5}px">${esc(ins)}</text><text class="s end" x="660" y="${y + lh - 5}" style="font-size:${lh < 16 ? 9.5 : 11}px">:${ln}</text></g>`; });
            // connectors
            selAsm.forEach(i => { const ln = A[i][2], y1 = 72 + (ln - 1) * 26 + 11, y2 = 72 + i * lh + lh / 2 - 1; s += `<path class="ed hi" d="M312 ${y1}C322 ${y1} 320 ${y2} 330 ${y2}" style="stroke-width:2"/>`; });
            if (sel.k === 'line' && !selAsm.length) s += `<text class="s" x="330" y="${76 + A.length * lh + 10}" style="fill:var(--bad)">line ${sel.i}: no instructions at all${st.opt ? ' (optimised away or merged)' : ''}</text>`;
            api.svg(SVG(680, Math.max(72 + 12 * 26, 72 + A.length * lh) + 22, s)); api.refresh();
          };
          onId(api, id => { const [k, v] = id.split(':'); if (k === 'O') { st.opt = +v; st.sel = { k: 'line', i: 4 }; draw(); if (st.opt) api.toast('-O2: lines 3–6 all start at <b>the same address</b>'); return; } st.sel = { k: k === 'A' ? 'asm' : 'line', i: +v }; draw(); });
          draw();
        },
        code: st => { const D = st.opt ? DL2 : DL0, sel = st.sel, A = st.opt ? O2 : O0, ln = sel.k === 'asm' ? A[sel.i][2] : sel.i; return { title: `readelf --debug-dump=decodedline (real, -O${st.opt ? 2 : 0})`, lines: ['File   Line  Address        Stmt', ...D.map(r => esc(`${r[0]}  ${String(r[1]).padStart(4)}   ${r[2].padEnd(13)}  ${r[3] != null ? r[3] : 'x'}`))], hl: D.map((r, i) => r[1] === ln ? i + 1 : -1).filter(i => i >= 0) }; },
        panel: st => { const A = st.opt ? O2 : O0, sel = st.sel; const ln = sel.k === 'asm' ? A[sel.i][2] : sel.i, n = A.filter(x => x[2] === ln).length; return { title: 'Line ' + ln, rows: [{ k: 'Instructions for it', v: n, hl: true }, { k: 'Selected address', v: sel.k === 'asm' ? '0x' + A[sel.i][0].toString(16) : '–' }, { k: 'Build', v: st.opt ? '-O2: lines merged' : '-O0: one block per line' }], foot: '"Stmt" marks a good place for a breakpoint. At -O2, lines 3–6 all begin at 0x401170 as separate <b>views</b>: one address, several lines.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Where is the variable?', tag: 'Play',
        body: `<p>Debug info also says where each variable <b>lives</b>. At -O0 every variable has a stack slot for its whole life. At -O2 a variable may sit in a register for a few instructions, be <b>recomputed</b> from other registers, or vanish. DWARF <b>location lists</b> describe this, address range by address range.</p>
               <p>Step through <code>area(3, 4)</code> and watch the locations change.</p>`,
        note: ['DWARF is a little stack machine', 'Locations are tiny programs: <code>DW_OP_breg5 0; DW_OP_breg4 0; DW_OP_mul; DW_OP_stack_value</code> means "push rdi, push rsi, multiply: that is the value". Real -O2 output for <code>a</code>, which never exists in any register at first.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const O = st.lopt, A = O ? O2.slice(11) : O0.slice(0, 14), i = O ? st.pc2 : st.pc;
            let s = `<text class="h" x="20" y="20">area() · ${O ? '-O2' : '-O0'} · pc = 0x${A[i][0].toString(16)}</text>`;
            A.forEach(([ad, ins], k) => { const y = 32 + k * (O ? 30 : 20), on = k === i, h = O ? 26 : 17;
              s += `<g data-id="${k}"><rect class="bx ${on ? 'hi' : ''}" x="16" y="${y}" width="270" height="${h}" rx="4"/><text class="s" x="22" y="${y + h - 5}">${ad.toString(16)}</text><text class="m" x="80" y="${y + h - 5}" style="font-size:11px">${esc(ins)}</text></g>`; if (on) s += `<text class="b" x="290" y="${y + h - 4}" style="fill:var(--on)">◀</text>`; });
            const V = ['w', 'h', 'a', 'b'];
            V.forEach((v, k) => { const y = 32 + k * 74; let loc, val;
              if (O) { [loc, val] = LOC2[i][v]; } else { loc = LOC0[v]; val = val0(i)[v]; }
              const bad = /optimized|garbage|not stored/.test(val);
              s += `<rect class="bx ${bad ? 'bad' : 'ac'}" x="318" y="${y}" width="346" height="66" rx="10"/><text class="mb" x="332" y="${y + 24}">${v}</text><text class="s" x="356" y="${y + 24}" style="fill:var(--ink)">${esc(loc)}</text><text class="m" x="332" y="${y + 50}" style="fill:${bad ? 'var(--bad)' : 'var(--accent)'}">gdb: ${v} = ${esc(val)}</text>`; });
            if (O) { const R = REG2[i]; s += `<text class="h" x="20" y="150">REGISTERS</text>`; Object.entries(R).forEach(([r, v], k) => s += `<rect class="bx" x="20" y="${162 + k * 36}" width="200" height="30" rx="6"/><text class="m" x="32" y="${182 + k * 36}">${r} = ${v}</text>`); }
            api.svg(SVG(680, 336, s)); api.refresh();
          };
          const ctl = () => `<button class="sbtn ${st.lopt ? '' : 'pri'}" data-a="o0">-O0</button><button class="sbtn ${st.lopt ? 'pri' : ''}" data-a="o2">-O2</button><button class="sbtn" data-a="prev">◀ stepi back</button><button class="sbtn pri" data-a="next">stepi ▶</button>`;
          const o = ov(api, ctl(), a => {
            if (a === 'o0' || a === 'o2') { st.lopt = a === 'o2' ? 1 : 0; o.innerHTML = ctl(); }
            const n = st.lopt ? 3 : 14, k = st.lopt ? 'pc2' : 'pc';
            if (a === 'next') st[k] = Math.min(n - 1, st[k] + 1); if (a === 'prev') st[k] = Math.max(0, st[k] - 1);
            draw(); if (st.lopt && st.pc2 === 1 && a === 'next') api.toast('imul overwrote rdi: <b>w is gone</b>');
          });
          onId(api, k => { st[st.lopt ? 'pc2' : 'pc'] = +k; draw(); });
          draw();
        },
        code: st => st.lopt
          ? { title: 'readelf --debug-dump=loc (real, area at -O2)', lines: ['w:', '  401170 401173  DW_OP_reg5 (rdi)', '  401173 401178  DW_OP_entry_value: (DW_OP_reg5 (rdi)); DW_OP_stack_value', 'a:', '  401170 401173  DW_OP_breg5 (rdi): 0; DW_OP_breg4 (rsi): 0; DW_OP_mul; DW_OP_stack_value', '  401173 401178  DW_OP_reg5 (rdi)', 'b:', '  401170 401173  DW_OP_breg5 (rdi): 0; DW_OP_breg4 (rsi): 0; DW_OP_mul; DW_OP_plus_uconst: 10; DW_OP_stack_value', '  401173 401178  DW_OP_breg4 (rsi): 0; DW_OP_entry_value: (DW_OP_reg5 (rdi)); DW_OP_mul; DW_OP_plus_uconst: 10; DW_OP_stack_value', 'h:  DW_OP_reg4 (rsi)        # one location, whole function'].map(l => /^[wabh]:/.test(l) ? `<span class="k">${esc(l)}</span>` : esc(l)), hl: st.pc2 === 0 ? [1, 4, 7] : [2, 5, 8] }
          : { title: 'readelf --debug-dump=info (real, -O0)', lines: ['DW_TAG_formal_parameter  w   DW_AT_location: DW_OP_fbreg: -36', 'DW_TAG_formal_parameter  h   DW_AT_location: DW_OP_fbreg: -40', 'DW_TAG_variable          a   DW_AT_location: DW_OP_fbreg: -24', 'DW_TAG_variable          b   DW_AT_location: DW_OP_fbreg: -20', '', '<span class="c"># fbreg = offset from the frame base, which is the CFA</span>', '<span class="c"># (rbp + 16 here), so −36 is [rbp−0x14]</span>'].map(l => l.startsWith('<') ? l : esc(l)), hl: [] },
        panel: st => ({ title: st.lopt ? '-O2: location lists' : '-O0: stack slots', rows: [{ k: 'Instruction', v: st.lopt ? O2[11 + st.pc2][1] : O0[st.pc][1] }, { k: 'Values available', v: st.lopt ? ['4 of 4', '2 of 4', '2 of 4'][st.pc2] : '4 slots, filled as stored', hl: true }], foot: 'gdb really printed these. At -O0, <code>a</code> and <code>b</code> show stale stack garbage until their line runs.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Why -O2 is confusing', tag: 'Play',
        body: `<p>Optimised code no longer runs in source order. Lines are merged, moved and deleted, so <code>next</code> <b>jumps around</b> or skips lines, and values print as <b>&lt;optimized out&gt;</b>. Sometimes a function is <b>inlined</b> and folded so completely that your breakpoint never fires.</p>
               <p>Step through the same program at both levels.</p>`,
        note: ['The usual fix', 'Debug with <code>-O0</code> or <code>-Og</code> ("optimise for debugging"), and keep <code>-O2 -g</code> for release crashes. Without <code>noinline</code>, gcc -O2 turned <code>area(3, 4)</code> into the constant 44: <code>break area</code> was set, but never hit.'],
        scene(api) {
          const st = api.st;
          const SEQ = [[4, 5, 6, 7, 10, 11, 12], [6, 10, 11]];
          const draw = () => {
            const O = st.gopt, seq = SEQ[O], cur = seq[Math.min(st.gl, seq.length - 1)];
            let s = '';
            SRC.forEach((l, i) => { const n = i + 1, y = 20 + i * 27, on = n === cur, visited = seq.slice(0, st.gl + 1).includes(n);
              s += `<rect class="bx ${on ? 'hi' : visited ? 'ac' : ''}" x="16" y="${y}" width="380" height="23" rx="5"/><text class="s" x="24" y="${y + 16}">${n}</text><text class="m" x="46" y="${y + 16}" style="font-size:11.5px">${esc(l)}</text>`;
              if (on) s += `<text class="b" x="402" y="${y + 17}" style="fill:var(--on)">◀ gdb</text>`; });
            // path of stops
            s += `<text class="h" x="470" y="30">STOPS SO FAR</text>`;
            seq.slice(0, st.gl + 1).forEach((n, k) => { const y = 44 + k * 30, odd = O && (k === 0 || n === 10);
              s += `<rect class="bx ${odd ? 'bad' : 'ac'}" x="470" y="${y}" width="194" height="24" rx="6"/><text class="m" x="482" y="${y + 17}">line ${n}${O && k === 0 ? ' (not 4!)' : O && n === 10 ? ' (7 skipped)' : ''}</text>`; });
            if (st.gl >= seq.length - 1) { const miss = [4, 5, 6, 7].filter(n => !seq.includes(n)); s += `<text class="s" x="470" y="${64 + seq.length * 30}" style="fill:${miss.length ? 'var(--bad)' : 'var(--accent)'}">${miss.length ? 'never stopped at lines ' + miss.join(', ') : 'all of area, in order'}</text>`; }
            wrap(`print a at the first stop: ${O ? '12, computed early' : '0, not computed yet'}`, 30).forEach((l, i) => s += `<text class="s" x="470" y="${96 + seq.length * 30 + i * 15}">${esc(l)}</text>`);
            api.svg(SVG(680, 352, s)); api.refresh();
          };
          const ctl = () => `<button class="sbtn ${st.gopt ? '' : 'pri'}" data-a="o0">-O0</button><button class="sbtn ${st.gopt ? 'pri' : ''}" data-a="o2">-O2</button><button class="sbtn" data-a="r">↺ run</button><button class="sbtn pri" data-a="n">next ▶</button>`;
          const o = ov(api, ctl(), a => { if (a === 'o0' || a === 'o2') { st.gopt = a === 'o2' ? 1 : 0; st.gl = 0; o.innerHTML = ctl(); } if (a === 'r') st.gl = 0; if (a === 'n') { st.gl = Math.min(SEQ[st.gopt].length - 1, st.gl + 1); if (st.gopt && st.gl === 1) api.toast('One <b>next</b> from line 6 lands in main: line 7 never shows'); } draw(); });
          draw();
        },
        code: st => ({ title: 'Real gdb sessions', lines: (st.gopt ? GDB2 : GDB0).map(l => l.startsWith('$') ? sh(l) : l.startsWith('(gdb)') ? `<span class="k">(gdb)</span>${esc(l.slice(5))}` : esc(l)), hl: st.gopt ? [2, 9, 16] : [2, 7] }),
        panel: st => ({ title: st.gopt ? 'gcc -g -O2' : 'gcc -g -O0', rows: [{ k: 'Breakpoint on area at', v: st.gopt ? 'line 6 (0x401170)' : 'line 4 (0x401140)', hl: true }, { k: 'Stops inside area', v: st.gopt ? 'line 6 only' : '4, 5, 6, 7' }, { k: 'w after one stepi', v: st.gopt ? '<optimized out>' : '3' }], foot: 'Both stop sequences are exactly what gdb did on this machine with <code>break area</code>, <code>run</code>, then <code>next</code> repeatedly.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Breakpoints are int3', tag: 'Play',
        body: `<p>How does a debugger stop a program? It <b>overwrites</b> the first byte of the instruction with <code>0xCC</code>, the one-byte <b>int3</b> instruction. When the CPU executes it, it traps into the kernel, which stops the program and wakes the debugger through <b>ptrace</b>. To continue, the debugger puts the original byte back.</p>
               <p>Step through a real 30-line debugger.</p>`,
        note: ['This really ran', 'The code panel is from a tiny debugger compiled on this machine. It printed <code>orig byte 55 -> cc</code>, then <code>trap! rip=401137 rdi=3 rsi=4</code>, then the program\'s <code>44</code>. Note rip is one past the int3, so the debugger backs it up.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const B = BP[st.bp];
            let s = '';
            const lanes = [['dbg', 'debugger (tracer)', 20], ['kern', 'Linux kernel', 250], ['prog', 'program ./e0 (tracee)', 480]];
            lanes.forEach(([k, n, x]) => s += `<rect class="bx ${B.who === k ? 'hi' : ''}" x="${x}" y="16" width="180" height="44" rx="10"/><text class="mb mid" x="${x + 90}" y="43" style="font-size:13px">${n}</text>`);
            if (B.msg) { const from = { dbg: 110, kern: 340, prog: 570 }, a = B.who === 'kern' ? from.prog : B.who === 'dbg' ? from.kern : from.kern, b = from[B.who];
              const xa = B.msg === 'SIGTRAP' ? 570 : B.who === 'prog' ? 110 : 110, xb = B.msg === 'SIGTRAP' ? 110 : B.who === 'prog' ? 570 : 340;
              s += `<path class="ed flow" d="M${xa} 72C${xa} 96 ${xb} 96 ${xb} 74" marker-end="url(#advAh)"/><text class="m mid" x="${(xa + xb) / 2}" y="${B.msg === 'SIGTRAP' ? 118 : 116}" style="fill:var(--on)">${B.msg}</text>`; }
            // memory bytes of area
            s += `<text class="h" x="20" y="160">MEMORY AT 0x401136 (area)</text>`;
            const bytes = [B.b0, '48', '89', 'e5', '89', '7d', 'ec'];
            bytes.forEach((b, i) => s += `<rect class="bx ${i === 0 ? (b === 'cc' ? 'bad pop' : 'ac') : ''}" x="${20 + i * 56}" y="172" width="50" height="46" rx="8"/><text class="mb mid" x="${45 + i * 56}" y="201">${b}</text>`);
            s += `<text class="s" x="20" y="238">${B.b0 === 'cc' ? 'cc = int3 (saved original: 55 = push rbp)' : '55 = push rbp'}</text>`;
            // registers
            s += `<text class="h" x="430" y="160">TRACEE REGISTERS</text>`;
            const rip = st.bp <= 2 ? '(running)' : st.bp === 3 || st.bp === 4 ? '0x401137' : '0x401136 → …';
            [['rip', rip], ['rdi', st.bp >= 3 ? '3' : '–'], ['rsi', st.bp >= 3 ? '4' : '–']].forEach(([r, v], i) => s += `<rect class="bx ${st.bp === 4 ? 'hi' : ''}" x="430" y="${172 + i * 34}" width="234" height="28" rx="6"/><text class="m" x="442" y="${191 + i * 34}">${r} = ${v}</text>`);
            s += `<rect class="bx hi" x="20" y="290" width="644" height="40" rx="10"/><text class="b" x="34" y="316">${st.bp + 1}/6 · ${esc(B.t)}</text>`;
            if (st.bp === 5) s += `<text class="m" x="34" y="352" style="fill:var(--accent)">program output: 44</text>`;
            api.svg(SVG(680, 364, s)); api.refresh();
          };
          ov(api, `<button class="sbtn" data-a="r">↺</button><button class="sbtn" data-a="b">◀ Back</button><button class="sbtn pri" data-a="n">Next ▶</button>`, a => { if (a === 'r') st.bp = 0; if (a === 'b') st.bp = Math.max(0, st.bp - 1); if (a === 'n') st.bp = Math.min(5, st.bp + 1); draw(); if (st.bp === 3 && a === 'n') api.toast('<b>Trap!</b> The program is frozen; the debugger is in charge'); });
          draw();
        },
        code: st => ({ title: 'mydbg.c (real, abridged; ran on this machine)', lines: MYDBG.map(src), hl: BP[st.bp].hl }),
        panel: st => ({ title: 'Step ' + (st.bp + 1), rows: [{ k: 'Byte at 0x401136', v: BP[st.bp].b0, hl: true }, { k: 'Who runs', v: { dbg: 'debugger', kern: 'kernel', prog: 'program' }[BP[st.bp].who] }, { k: 'Real output', v: st.bp >= 4 ? 'trap! rip=401137' : st.bp >= 1 ? 'orig byte 55 -> cc' : '–' }], foot: 'gdb does the same, plus one trick: after restoring the byte it single-steps one instruction and puts <code>cc</code> back, so the breakpoint stays set.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Single-stepping', tag: 'Play',
        body: `<p><code>stepi</code> uses a CPU feature: the <b>trap flag</b> (TF, bit 8 of RFLAGS). With TF set, the CPU runs exactly <b>one</b> instruction and then raises a debug exception, so the debugger regains control (<code>PTRACE_SINGLESTEP</code>). Source-level <code>next</code> is built from stepi plus temporary breakpoints.</p>
               <p>Compare stepi and next through main.</p>`,
        note: ['next over a call', 'Single-stepping through <code>printf</code> would take thousands of stops. So when <code>next</code> steps into a call, gdb plants a temporary breakpoint at the <b>return address</b> and lets the callee run at full speed.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const inA = st.cpu < 14, M = inA ? O0.slice(0, 14) : O0.slice(14), i = inA ? st.cpu : st.cpu - 14;
            let s = '';
            M.forEach(([ad, ins, ln], k) => { const y = 16 + k * 19, on = k === i;
              s += `<rect class="bx ${on ? 'hi' : ''}" x="16" y="${y}" width="330" height="17" rx="4"/><text class="s" x="22" y="${y + 13}">${ad.toString(16)}</text><text class="m" x="80" y="${y + 13}" style="font-size:11px">${esc(ins)}</text><text class="s end" x="340" y="${y + 13}">:${ln}</text>`;
              if (on) s += `<text class="b" x="350" y="${y + 14}" style="fill:var(--on)">◀ rip</text>`; });
            // RFLAGS
            s += `<text class="h" x="420" y="30">RFLAGS (low 12 bits)</text>`;
            const names = ['CF', '', 'PF', '', 'AF', '', 'ZF', 'SF', 'TF', 'IF', 'DF', 'OF'];
            for (let b = 11; b >= 0; b--) { const x = 420 + (11 - b) * 20, on = b === 8 ? st.tf : b === 9;
              s += `<rect x="${x}" y="40" width="18" height="26" rx="3" fill="${b === 8 && st.tf ? 'var(--on)' : on ? 'var(--accent-soft)' : 'var(--panel)'}" stroke="${b === 8 ? 'var(--on)' : 'var(--line)'}" stroke-width="${b === 8 ? 2 : 1}"/><text class="s mid" x="${x + 9}" y="58" style="font-size:9px;fill:var(--ink)">${on ? 1 : 0}</text><text class="s mid" x="${x + 9}" y="80" style="font-size:8.5px">${names[b]}</text>`; }
            s += `<text class="s" x="420" y="100">${st.tf ? 'TF = 1: trap after the next instruction' : 'TF = 0: run freely'}</text>`;
            s += `<rect class="bx hi" x="420" y="124" width="244" height="64" rx="12"/><text class="h" x="434" y="146">PTRACE STOPS</text><text class="b" x="434" y="174" style="font-size:24px">${st.stops}</text>`;
            s += `<text class="s" x="420" y="214" style="fill:var(--ink)">${esc(st.lastMsg || 'each stop = a round trip:')}</text><text class="s" x="420" y="232">program → kernel → debugger → back</text>`;
            api.svg(SVG(680, 16 + 19 * 19 + 8, s)); api.refresh();
          };
          const stepi = () => { st.tf = true; const ins = O0[st.cpu][1];
            if (ins.startsWith('call 401136')) { st.cpu = 0; st.lastMsg = 'stepped INTO area()'; }
            else if (st.cpu === 13) { st.cpu = 24; st.lastMsg = 'ret: back in main'; }
            else { if (ins.includes('printf')) st.lastMsg = 'stepi would enter printf; skipped here'; st.cpu = Math.min(O0.length - 1, st.cpu + 1); }
            st.stops++; };
          const next = () => {
            const ln = O0[st.cpu][2]; let n = 0;
            while (st.cpu < O0.length - 1 && O0[st.cpu][2] === ln) {
              if (st.cpu === 13) { n++; st.cpu = 24; break; }
              if (O0[st.cpu][1].startsWith('call')) { n += 2; st.cpu++; st.lastMsg = 'call: temp breakpoint at return'; }
              else { n++; st.cpu++; }
            }
            st.stops += n; st.tf = false; return n;
          };
          ov(api, `<button class="sbtn" data-a="r">↺ main</button><button class="sbtn pri" data-a="si">stepi</button><button class="sbtn pri" data-a="n">next</button>`, a => {
            if (a === 'r') { st.cpu = 19; st.stops = 0; st.tf = false; st.lastMsg = ''; }
            if (a === 'si') { st.lastMsg = 'one instruction, one trap'; stepi(); }
            if (a === 'n') { st.lastMsg = ''; const n = next(); if (!st.lastMsg) st.lastMsg = `${n} single-steps until the line changed`; }
            draw();
          });
          draw();
        },
        code: st => ({ title: 'How gdb\'s stepping works (simplified)', lines: ['# stepi', 'ptrace(PTRACE_SINGLESTEP, pid, 0, 0);  // kernel sets TF', 'waitpid(pid, &status, 0);              // SIGTRAP after 1 insn', '', '# next (step over)', 'line = line_of(pc)', 'repeat:', '    singlestep()', '    if we entered a new function:', '        set temporary breakpoint at return address', '        continue; wait; remove it', 'until line_of(pc) != line   and pc is a statement start'].map(l => l.startsWith('#') ? `<span class="c">${esc(l)}</span>` : src(l)), hl: st.tf ? [1, 2] : [7, 8, 9] }),
        panel: st => ({ title: 'At 0x' + O0[st.cpu][0].toString(16), rows: [{ k: 'Source line', v: O0[st.cpu][2] }, { k: 'Ptrace stops', v: st.stops, hl: true }, { k: 'Stepping into area by stepi', v: '14 more stops' }], foot: 'From line 9, <b>next</b> costs about 7 stops; stepping instruction by instruction through area() too would cost about 20.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Unwinding the stack', tag: 'Deep dive',
        body: `<p><code>bt</code> must find every caller. With <b>frame pointers</b>, each frame starts with the caller's saved <code>rbp</code>, so the debugger follows a linked list. Optimised code often reuses <code>rbp</code> as a normal register, so debuggers, profilers and C++ exceptions use <b>CFI</b> tables (<code>.eh_frame</code>) instead: "at this pc, the caller's frame is at rsp + 8".</p>
               <p>Unwind with both methods.</p>`,
        note: ['Frame pointers are back', 'Because unwinding with CFI is slow for always-on profilers, Fedora (2023) and Ubuntu (24.04) rebuilt their packages with <code>-fno-omit-frame-pointer</code>, trading roughly 1% speed for cheap, reliable stack traces.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const O2m = st.uo === 1, fp = st.um === 'fp';
            let s = `<text class="h" x="20" y="20">STACK (${O2m ? '-O2, illustrative' : '-O0, real addresses from gdb'})</text>`;
            if (!O2m) {
              STK.forEach(([a, v, what], i) => { const y = 32 + i * 34, hiRA = (st.uw >= 1 && a === 0x7fffffffd1b8) || (st.uw >= 2 && a === 0x7fffffffd1e8), hiFP = fp && ((st.uw >= 1 && a === 0x7fffffffd1b0) || (st.uw >= 2 && a === 0x7fffffffd1e0));
                s += `<rect class="bx ${hiRA ? 'hi' : hiFP ? 'ac' : ''}" x="16" y="${y}" width="330" height="30" rx="5"/><text class="s" x="22" y="${y + 19}">${a.toString(16).slice(-4)}</text><text class="m" x="64" y="${y + 19}" style="font-size:11.5px">${esc(v)}</text><text class="s end" x="340" y="${y + 19}">${esc(what)}</text>`; });
              const rbpY = st.uw === 0 ? 6 : 1; s += `<text class="m" x="352" y="${32 + rbpY * 34 + 19}" style="fill:var(--accent)">◀ rbp${st.uw ? ' (main)' : ''}</text>`;
              if (fp && st.uw >= 1) s += `<path class="ed ac" d="M346 ${32 + 6 * 34 + 15}C380 ${32 + 6 * 34} 380 ${32 + 34 + 30} 346 ${32 + 34 + 15}" marker-end="url(#advAa)"/>`;
            } else {
              [['…', 'main\'s caller'], ['0x7ffff7c27781', 'return address → libc'], ['(8 bytes)', 'main: sub rsp, 8'], ['0x401051', 'return address → main'], ['rbp = 0x1', 'rbp holds data, not a frame']].forEach(([v, w], i) => { const y = 32 + i * 34; s += `<rect class="bx ${(st.uw >= 1 && i === 3) || (st.uw >= 2 && i === 1) ? 'hi' : i === 4 && fp && st.uw ? 'bad' : ''}" x="16" y="${y}" width="330" height="30" rx="5"/><text class="m" x="24" y="${y + 19}" style="font-size:11.5px">${esc(v)}</text><text class="s end" x="340" y="${y + 19}">${esc(w)}</text>`; });
            }
            // frames found
            s += `<text class="h" x="420" y="20">bt (${fp ? 'frame-pointer walk' : 'CFI walk'})</text>`;
            const frames = O2m ? (fp ? [['#0', 'area', 'ok'], ['#1', '0x?????? ??', 'bad'], ['#2', 'garbage…', 'bad']] : [['#0', 'area', 'ok'], ['#1', 'main', 'ok'], ['#2', '__libc_start_call_main', 'ok']]) : [['#0', 'area', 'ok'], ['#1', 'main', 'ok'], ['#2', '__libc_start_call_main', 'ok']];
            frames.slice(0, st.uw + 1).forEach(([n, f, ok], i) => s += `<rect class="bx ${ok === 'ok' ? 'ac' : 'bad'} pop" x="420" y="${32 + i * 40}" width="244" height="34" rx="8"/><text class="m" x="432" y="${54 + i * 40}">${n} ${esc(f)}</text>`);
            const rule = O2m ? (st.uw === 0 ? 'area @401170: CFA = rsp+8, ra = [CFA−8]' : 'main @401051: CFA = rsp+16, ra = [CFA−8]') : (st.uw === 0 ? 'area @40114a: CFA = rbp+16, ra = [CFA−8]' : 'main @40117b: CFA = rbp+16, ra = [CFA−8]');
            s += `<text class="h" x="420" y="170">${fp ? 'RULE' : 'CFI ROW USED'}</text>`;
            wrap(fp ? 'caller rbp = [rbp], return address = [rbp+8]' : rule, 34).forEach((l, i) => s += `<text class="s" x="420" y="${190 + i * 16}" style="fill:var(--ink)">${esc(l)}</text>`);
            if (O2m && fp && st.uw) s += `<text class="s" x="420" y="240" style="fill:var(--bad)">rbp was never a frame pointer here</text>`;
            api.svg(SVG(680, 312, s)); api.refresh();
          };
          const ctl = () => `<button class="sbtn ${st.uo ? '' : 'pri'}" data-a="o0">-O0</button><button class="sbtn ${st.uo ? 'pri' : ''}" data-a="o2">-O2</button><button class="sbtn ${st.um === 'fp' ? 'pri' : ''}" data-a="fp">frame pointers</button><button class="sbtn ${st.um === 'cfi' ? 'pri' : ''}" data-a="cfi">CFI</button><button class="sbtn pri" data-a="u">Unwind ▸</button>`;
          const o = ov(api, ctl(), a => { if (a === 'o0' || a === 'o2') { st.uo = a === 'o2' ? 1 : 0; st.uw = 0; } if (a === 'fp' || a === 'cfi') { st.um = a; st.uw = 0; } if (a === 'u') { st.uw = (st.uw + 1) % 3; if (st.uo && st.um === 'fp' && st.uw === 1) api.toast('Following rbp at -O2 gives <b>garbage frames</b>'); } o.innerHTML = ctl(); draw(); });
          draw();
        },
        code: st => st.uo
          ? { title: 'readelf --debug-dump=frames-interp e2 (real)', lines: ['FDE pc=0000000000401170..0000000000401178   # area', '   LOC              CFA      ra', '   0000000000401170 rsp+8    c-8', '', 'FDE pc=0000000000401040..0000000000401066   # main', '   LOC              CFA      ra', '   0000000000401040 rsp+8    c-8', '   0000000000401044 rsp+16   c-8', '   0000000000401065 rsp+8    c-8'].map(l => asm(l)), hl: st.uw === 0 ? [2] : [7] }
          : { title: 'readelf --debug-dump=frames-interp e0 (real)', lines: ['FDE pc=0000000000401136..000000000040115a   # area', '   LOC              CFA      rbp   ra', '   0000000000401136 rsp+8    u     c-8', '   0000000000401137 rsp+16   c-16  c-8', '   000000000040113a rbp+16   c-16  c-8', '   0000000000401159 rsp+8    c-16  c-8', '', '(gdb) bt                    # real', '#0  area (w=3, h=4) at e.c:5', '#1  0x000000000040117b in main (argc=1, argv=0x7fffffffd318) at e.c:9'].map(l => asm(l)), hl: st.uw === 0 ? [4] : [9] },
        panel: st => ({ title: st.um === 'fp' ? 'Frame-pointer walk' : 'CFI walk', rows: [{ k: 'Needs', v: st.um === 'fp' ? 'rbp kept as a frame pointer' : '.eh_frame tables (always present)' }, { k: 'Speed', v: st.um === 'fp' ? 'very fast' : 'slower: table lookups' }, { k: 'Works at -O2?', v: st.um === 'fp' ? 'only with -fno-omit-frame-pointer' : 'yes', hl: true }], foot: 'c−8 means "the return address is saved at CFA − 8". CFA (canonical frame address) is the value of rsp just before the call instruction.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Sanitizers: ASan', tag: 'Deep dive',
        body: `<p>Compilers can also add checks. <b>AddressSanitizer</b> (<code>-fsanitize=address</code>) keeps <b>shadow memory</b>: one shadow byte for every 8 bytes of memory, saying how many are valid. Before every load and store, the compiler inserts a check of the shadow byte, and the allocator surrounds each block with poisoned <b>redzones</b>.</p>
               <p>Read <code>a[i]</code> from a 4-int heap block.</p>`,
        note: ['The cost', 'Programs typically run about 2× slower and use more memory, so ASan is for tests and fuzzing, not production. Siblings: UBSan (undefined behaviour), TSan (data races), MSan (uninitialised reads).'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const base = HEAP, addr = base + 4 * st.ai, sh = Math.floor(addr / 8) + SHADOW_OFF;
            const shadowFor = a => { const off = a - (base - 16); if (off < 0 || off >= 64) return 'fa'; if (off < 16) return 'fa'; if (off < 32) return st.freed ? 'fd' : '00'; return 'fa'; };
            const k = shadowFor(addr), ok = k === '00';
            let s = `<text class="h" x="20" y="22">APPLICATION MEMORY (int *a = malloc(16))</text>`;
            for (let q = 0; q < 6; q++) { const a0 = base - 16 + q * 8, kind = shadowFor(a0), x = 20 + q * 108;
              s += `<rect x="${x}" y="36" width="102" height="46" rx="8" fill="${kind === '00' ? 'var(--accent-soft)' : kind === 'fd' ? 'color-mix(in srgb,#a07cff 22%,var(--panel))' : 'color-mix(in srgb,var(--bad) 18%,var(--panel))'}" stroke="${kind === '00' ? 'var(--accent)' : 'var(--bad)'}"/>`;
              for (let w = 0; w < 2; w++) { const idx = (a0 + w * 4 - base) / 4, sel = idx === st.ai;
                s += `<g data-id="${idx}"><rect class="bx ${sel ? (ok ? 'hi' : 'bad') : ''}" x="${x + 4 + w * 49}" y="40" width="45" height="38" rx="6" style="${idx < 0 || idx > 7 ? 'opacity:.5' : ''}"/><text class="m mid" x="${x + 26 + w * 49}" y="64" style="font-size:11px">${idx >= 0 && idx < 4 ? 'a[' + idx + ']' : idx >= 0 ? 'a[' + idx + ']' : 'hdr'}</text></g>`; }
              s += `<text class="s mid" x="${x + 51}" y="98">…${(a0 & 0xfff).toString(16)}</text>`;
              s += `<path class="ed dash" d="M${x + 51} 104V128" marker-end="url(#advA)"/>`;
              s += `<rect class="bx ${kind === '00' ? 'ac' : 'bad'}" x="${x + 26}" y="132" width="50" height="34" rx="6"/><text class="mb mid" x="${x + 51}" y="155">${kind}</text>`; }
            s += `<text class="h" x="20" y="190">SHADOW BYTES (1 per 8 bytes)</text>`;
            s += `<rect class="bx ${ok ? 'ac' : 'bad'}" x="20" y="206" width="644" height="88" rx="12"/>`;
            s += `<text class="m" x="34" y="230">load a[${st.ai}]: addr = 0x${addr.toString(16)}</text><text class="m" x="34" y="252">shadow = (addr &gt;&gt; 3) + 0x7fff8000 = 0x${sh.toString(16)} → ${k}</text>`;
            s += `<text class="b" x="34" y="280" style="fill:${ok ? 'var(--accent)' : 'var(--bad)'}">${ok ? '✓ 00: all 8 bytes valid, load allowed' : k === 'fd' ? '✗ ERROR: AddressSanitizer: heap-use-after-free' : '✗ ERROR: AddressSanitizer: heap-buffer-overflow'}</text>`;
            api.svg(SVG(680, 306, s)); api.refresh();
          };
          onId(api, i => { const n = +i; if (n < 0 || n > 7) return; st.ai = n; draw(); if (n >= 4 && !st.freed) api.toast('Redzone! <b>heap-buffer-overflow</b> caught'); });
          const ctl = () => `<button class="sbtn" data-a="m">◀ i−1</button><button class="sbtn" data-a="p">i+1 ▶</button><button class="sbtn ${st.freed ? 'pri' : ''}" data-a="f">${st.freed ? 'free(a) done' : 'free(a)'}</button>`;
          const o = ov(api, ctl(), a => { if (a === 'm') st.ai = Math.max(0, st.ai - 1); if (a === 'p') st.ai = Math.min(7, st.ai + 1); if (a === 'f') st.freed = !st.freed; o.innerHTML = ctl(); draw(); });
          draw();
        },
        code: st => st.ai >= 4 && !st.freed
          ? { title: 'Real ASan report (trimmed)', lines: ['==269043==ERROR: AddressSanitizer: heap-buffer-overflow', '  on address 0x7bc1199e0020 ...', 'READ of size 4 at 0x7bc1199e0020 thread T0', '    #0 in get  ov.c:2', '    #1 in main ov.c:6', '0x7bc1199e0020 is located 0 bytes after 16-byte region', '  [0x7bc1199e0010,0x7bc1199e0020)', 'Shadow bytes around the buggy address:', '=>0x7bc1199e0000: fa fa 00 00[fa]fa fa fa fa fa fa fa ...', '  Heap left redzone: fa    Freed heap region: fd'].map(esc), hl: [0, 8] }
          : { title: 'gcc -O1 -fsanitize=address (real)', lines: [src('int get(int *a, int i) { return a[i]; }'), '', ...['get:', '  movsxd rsi, esi', '  lea rdi, [rdi+rsi*4]        # addr = &a[i]', '  mov rax, rdi', '  shr rax, 3                  # addr >> 3', '  movzx edx, BYTE PTR 2147450880[rax]   # shadow byte (0x7fff8000)', '  mov rax, rdi', '  and eax, 7', '  add eax, 3                  # last byte of the 4-byte load', '  cmp al, dl', '  jl .L2', '  test dl, dl', '  jne .L6                     # poisoned → report', '.L2:', '  mov eax, DWORD PTR [rdi]    # the real load', '  ret', '.L6:', '  call __asan_report_load4@PLT'].map(asm)], hl: [7, 16] },
        panel: st => ({ title: 'a[' + st.ai + ']', rows: [{ k: 'In bounds?', v: st.ai < 4 ? 'yes' : 'no: redzone', hl: st.ai >= 4 }, { k: 'Block', v: st.freed ? 'freed (fd)' : 'live (00)' }, { k: 'Checks inserted', v: 'every load and store' }], foot: 'The shadow constant and the report are real gcc 16 output; the heap address is from one run.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>DWARF maps addresses to lines and variables to locations; optimisation makes those maps patchy. Debuggers stop programs with <code>int3</code>, ptrace and the trap flag, unwind with frame pointers or CFI, and sanitizers turn silent memory bugs into loud reports. That completes <b>Compiler Craft</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'gdb prints <code>&lt;optimized out&gt;</code> for <code>w</code>. Why?', o: ['w was never used', 'At this pc, no register or memory holds w any more', 'gdb is broken', 'The program crashed'], a: 1, why: 'The location list has no (recoverable) location for w at this address; its register was reused.' },
          { q: 'A software breakpoint on x86 is implemented by…', o: ['a special CPU register only', 'writing the int3 byte 0xCC over the instruction', 'recompiling the program', 'pausing the clock'], a: 1, why: 'The trap goes to the kernel, which stops the tracee and notifies the debugger via ptrace.' },
          { q: 'Why do profilers and exceptions rely on CFI (.eh_frame) instead of rbp?', o: ['CFI is smaller', 'Optimised code may use rbp as a normal register, so the rbp chain is broken', 'rbp is 32-bit', 'CFI is newer so it must be better'], a: 1, why: 'With -fomit-frame-pointer, only the CFI tables describe how to find the caller.' },
        ],
        scene(api) {
          let s = '';
          ['55', '48', '89', 'e5'].forEach((b, i) => s += `<rect class="bx ${i === 0 ? 'bad' : ''}" x="${180 + i * 84}" y="60" width="72" height="60" rx="10"/><text class="mb mid" x="${216 + i * 84}" y="97" style="font-size:20px">${i === 0 ? 'cc' : b}</text>`);
          s += `<text class="m mid" x="340" y="150">int3 over "push rbp": the debugger is in charge</text>`;
          s += `<text class="s mid" x="340" y="180">e.c:4 ⟷ 0x401140 · w in rdi · bt via .eh_frame</text>`;
          api.svg(SVG(680, 220, s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Line table', sub: '.debug_line', v: 'addr ⟷ line' }, { k: 'Locations', sub: 'location lists', v: 'reg, stack, computed' }, { k: 'Breakpoints', sub: 'int3 + ptrace', v: '0xCC' }, { k: 'Stepping', sub: 'trap flag', v: 'one insn' }, { k: 'Unwinding', sub: 'rbp chain or CFI', v: 'bt' }, { k: 'ASan', sub: 'shadow memory', v: 'redzones' }], foot: 'You have reached the end of <b>Compiler Craft</b>.' }),
      },
    ],
  });
})();
