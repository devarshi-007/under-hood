// Lesson · Linkers & Loaders (Compiler Craft · Advanced Topics)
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

  // ===== real data: gcc 16 -O1 -c main.c math.c ; gcc -no-pie main.o math.o (x86-64 Linux) =====
  const MAIN_C = ['#include <stdio.h>', 'extern int scale;', 'int square(int x);', 'int main(void) {', '  int r = square(5) * scale;', '  printf("%d\\n", r);', '  return 0;', '}'];
  const MATH_C = ['int scale = 3;', 'int square(int x) {', '  return x * x;', '}'];
  const SYMS = {
    main: [['main', 'T', '.text', 'defined: code, 50 bytes'], ['square', 'U', '', 'undefined: used, not defined'], ['scale', 'U', '', 'undefined: used, not defined'], ['printf', 'U', '', 'undefined: used, not defined']],
    math: [['square', 'T', '.text', 'defined: code, 6 bytes'], ['scale', 'D', '.data', 'defined: data, 4 bytes']],
  };
  const NM = { main: ['0000000000000000 r .LC0', '0000000000000000 T main', '                 U printf', '                 U scale', '                 U square'], math: ['0000000000000000 D scale', '0000000000000000 T square'] };
  // main's 11 instructions, bytes from objdump -d -r main.o; holes = relocations
  const INS = [
    [0x00, ['48', '83', 'ec', '08'], 'sub rsp,0x8'],
    [0x04, ['bf', '05', '00', '00', '00'], 'mov edi,0x5'],
    [0x09, ['e8', '00', '00', '00', '00'], 'call ????', 0],
    [0x0e, ['0f', 'af', '05', '00', '00', '00', '00'], 'imul eax,[rip+????]', 1],
    [0x15, ['89', 'c6'], 'mov esi,eax'],
    [0x17, ['48', '8d', '3d', '00', '00', '00', '00'], 'lea rdi,[rip+????]', 2],
    [0x1e, ['b8', '00', '00', '00', '00'], 'mov eax,0x0'],
    [0x23, ['e8', '00', '00', '00', '00'], 'call ????', 3],
    [0x28, ['b8', '00', '00', '00', '00'], 'mov eax,0x0'],
    [0x2d, ['48', '83', 'c4', '08'], 'add rsp,0x8'],
    [0x31, ['c3'], 'ret'],
  ];
  const BASE = 0x401136;
  // [field offset, type, symbol, S (final address), patched bytes, patched disasm]
  const REL = [
    [0x0a, 'R_X86_64_PLT32', 'square', 0x401168, ['24', '00', '00', '00'], 'call 401168 <square>'],
    [0x11, 'R_X86_64_PC32', 'scale', 0x404018, ['cd', '2e', '00', '00'], 'imul eax,[rip+0x2ecd] # scale'],
    [0x1a, 'R_X86_64_PC32', '.LC0 "%d\\n"', 0x402004, ['b0', '0e', '00', '00'], 'lea rdi,[rip+0xeb0] # "%d\\n"'],
    [0x24, 'R_X86_64_PLT32', 'printf', 0x401030, ['d2', 'fe', 'ff', 'ff'], 'call 401030 <printf@plt>'],
  ];
  const relVal = r => { const v = r[3] - 4 - (BASE + r[0]); return v; };
  const s32 = v => (v < 0 ? '−' : '') + '0x' + Math.abs(v).toString(16);

  // ===== PLT / GOT (real addresses from objdump of the -no-pie build) =====
  const PLT = [
    ['0000000000401020 <.plt>:', ''],
    ['  401020: push QWORD PTR [rip+0x2fca]  # GOT+8: link_map', 'p0a'],
    ['  401026: jmp  QWORD PTR [rip+0x2fcc]  # GOT+16: resolver', 'p0b'],
    ['', ''],
    ['0000000000401030 <printf@plt>:', ''],
    ['  401030: jmp  QWORD PTR [rip+0x2fca]  # 404000 GOT[printf]', 'jmp'],
    ['  401036: push 0x0                     # relocation index', 'push'],
    ['  40103b: jmp  401020 <.plt>', 'j0'],
    ['', ''],
    ['$ objdump -s -j .got.plt app   # before the first call', ''],
    [' 403ff8 00000000 00000000 36104000 00000000', 'got'],
  ];

  // ===== loader / ASLR =====
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo));
  const newBases = pie => ({ exe: pie ? 0x550000000000 + rnd(0, 0xffffff) * 0x1000 : 0x400000, heapGap: rnd(0x100, 0x20000) * 0x1000, lib: 0x7f0000000000 + rnd(0, 0xffffff) * 0x1000, stack: 0x7ffc00000000 + rnd(0, 0x3ffff) * 0x1000 });
  const h12 = v => v.toString(16).padStart(12, '0');

  Course.register({
    id: 'linking',
    state: () => ({ comp: { main: false, math: false }, sym: 'square', lk: 0, rel: [false, false, false, false], rsel: 0, withMath: true, withDup: false, dyn: true, nproc: 6, calls: 0, resolves: 0, got: 0x401036, at: '', ld: 0, pie: true, B: newBases(true), runs: 1 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Separate compilation', tag: 'Concept',
        body: `<p>Big programs are split into many files, and each <code>.c</code> file is compiled <b>on its own</b> into an <b>object file</b> (<code>.o</code>). While compiling <code>main.c</code>, gcc has never seen <code>math.c</code>, so <code>square</code> and <code>scale</code> are just promises.</p>
               <p>Compile both files, then click a symbol. Each object file carries a <b>symbol table</b>: what it <b>defines</b> and what it still <b>needs</b>.</p>`,
        note: ['Why bother?', 'Change one file in a 10,000-file project and only that one file is recompiled. The <b>linker</b> then stitches the objects together, which is much faster than compiling everything again.'],
        scene(api) {
          const st = api.st;
          const card = (k, y, lines) => {
            const on = st.comp[k], syms = SYMS[k], h = Math.max(lines.length * 17 + 40, syms.length * 30 + 52);
            let s = `<g data-id="c:${k}"><rect class="bx ${on ? 'ac' : 'hi'}" x="16" y="${y}" width="240" height="${h}" rx="12"/><text class="mb" x="30" y="${y + 24}">${k}.c</text>`;
            lines.forEach((l, i) => s += `<text class="s" x="30" y="${y + 46 + i * 17}" style="fill:var(--ink)">${esc(l)}</text>`);
            s += `</g>`;
            s += `<path class="ed ${on ? 'ac' : 'dash'}" d="M262 ${y + h / 2}H318" marker-end="url(#${on ? 'advAa' : 'advA'})"/><text class="s mid" x="290" y="${y + h / 2 - 10}">gcc -c</text>`;
            if (!on) s += `<g data-id="c:${k}"><rect class="bx ghost" x="326" y="${y}" width="338" height="${h}" rx="12"/><text class="b mid" x="495" y="${y + h / 2 + 5}" style="fill:var(--ink3)">click to compile ${k}.c</text></g>`;
            else {
              s += `<g class="pop"><rect class="bx" x="326" y="${y}" width="338" height="${h}" rx="12"/><text class="mb" x="340" y="${y + 24}">${k}.o</text><text class="s end" x="652" y="${y + 24}">symbol table</text>`;
              syms.forEach(([n, t, sec, why], i) => { const yy = y + 38 + i * 30, def = t !== 'U', sel = st.sym === n;
                s += `<g data-id="s:${n}"><rect class="bx ${sel ? 'hi' : ''}" x="338" y="${yy}" width="314" height="25" rx="6"/><rect x="344" y="${yy + 4}" width="20" height="17" rx="4" class="${def ? 'ok' : 'no'}"/><text class="m mid w" x="354" y="${yy + 17}" style="font-size:11px">${t}</text><text class="m" x="374" y="${yy + 17}">${n}</text><text class="s" x="450" y="${yy + 17}">${def ? sec + ' · ' : ''}${def ? 'defined here' : 'needed from elsewhere'}</text></g>`; });
              s += `</g>`;
            }
            return [s, h];
          };
          const draw = () => {
            const [a, h1] = card('main', 16, MAIN_C), [b, h2] = card('math', 16 + h1 + 30, MATH_C);
            let s = a + b;
            const H = 16 + h1 + 30 + h2 + 16;
            api.svg(SVG(680, H, s)); api.refresh();
          };
          onId(api, id => {
            const [t, k] = id.split(':');
            if (t === 'c' && !st.comp[k]) { st.comp[k] = true; if (st.comp.main && st.comp.math) api.toast('Two objects, compiled <b>independently</b>. Who connects them?'); }
            if (t === 's') st.sym = k;
            draw();
          });
          draw();
        },
        code: st => {
          const L = [], hl = [];
          ['main', 'math'].forEach(k => { L.push(sh(`$ nm ${k}.o`)); if (!st.comp[k]) L.push('<span class="c"># (not compiled yet)</span>'); else NM[k].forEach(l => { if (l.endsWith(' ' + st.sym)) hl.push(L.length); L.push(esc(l)); }); L.push(''); });
          L.push('<span class="c"># T = text (code)   D = initialised data</span>', '<span class="c"># U = undefined: the linker must find it</span>');
          return { title: 'nm: list an object\'s symbols (real output)', lines: L, hl };
        },
        panel: st => {
          const where = k => SYMS[k].find(x => x[0] === st.sym);
          const def = ['main', 'math'].filter(k => st.comp[k] && where(k) && where(k)[1] !== 'U'), use = ['main', 'math'].filter(k => st.comp[k] && where(k) && where(k)[1] === 'U');
          return { title: 'Symbol: ' + st.sym, rows: [{ k: 'Defined in', v: st.sym === 'printf' ? 'libc (not here)' : def.map(k => k + '.o').join(', ') || '?', hl: def.length > 0 }, { k: 'Needed by', v: use.map(k => k + '.o').join(', ') || '–' }, { k: 'Address known?', v: 'not yet: every .o starts at 0' }], foot: 'Both object files put their code at address 0. Only the linker decides the final layout.' };
        },
      },
      // 2 ─────────────────────────────
      {
        title: 'Resolve, then merge', tag: 'Play',
        body: `<p>The linker works in phases. First <b>symbol resolution</b>: every undefined symbol must match exactly one definition. Then <b>section merging</b>: all <code>.text</code> pieces become one <code>.text</code>, all <code>.data</code> one <code>.data</code>, and every symbol gets its final <b>address</b>.</p>
               <p>Run the phases and watch the global symbol table fill in.</p>`,
        note: ['printf is special', 'printf lives in the shared library <code>libc.so.6</code>, so the linker only notes "find this at run time" and routes calls through a small stub, <code>printf@plt</code>. More on that soon.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const P = st.lk;
            let s = `<text class="h" x="20" y="22">INPUT OBJECTS</text><text class="h" x="420" y="22">OUTPUT: a.out (non-PIE)</text>`;
            // inputs
            const blk = (x, y, w, h, c, t, sub, cls = '') => `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" opacity=".88"/><text class="m w" x="${x + 8}" y="${y + 17}" style="font-size:12px">${t}</text>${sub ? `<text class="s w" x="${x + 8}" y="${y + 32}" style="fill:#fff;opacity:.9">${sub}</text>` : ''}</g>`;
            s += `<rect class="bx" x="16" y="32" width="220" height="166" rx="10"/><text class="mb" x="28" y="54">main.o</text>`;
            s += blk(28, 64, 196, 40, COL[0], '.text  (50 B)', 'main');
            s += blk(28, 110, 196, 24, COL[2], '.rodata  "%d\\n"');
            s += `<text class="s" x="28" y="156">needs: square, scale, printf</text><text class="s" x="28" y="174">defines: main</text>`;
            s += `<rect class="bx" x="16" y="212" width="220" height="132" rx="10"/><text class="mb" x="28" y="234">math.o</text>`;
            s += blk(28, 244, 196, 40, COL[0], '.text  (6 B)', 'square');
            s += blk(28, 290, 196, 24, COL[1], '.data  scale = 3');
            s += `<text class="s" x="28" y="334">defines: square, scale</text>`;
            // resolution arrows
            if (P >= 1) {
              s += `<path class="ed ac fadein" d="M236 150C290 150 290 264 236 264" marker-end="url(#advAa)"/><text class="s fadein" x="274" y="200" style="fill:var(--accent)">square ✓</text>`;
              s += `<path class="ed ac fadein" d="M236 158C310 158 310 302 236 302" marker-end="url(#advAa)"/><text class="s fadein" x="294" y="230" style="fill:var(--accent)">scale ✓</text>`;
              s += `<g class="fadein"><rect class="bx hi" x="250" y="40" width="140" height="44" rx="10"/><text class="m mid" x="320" y="58">libc.so.6</text><text class="s mid" x="320" y="76">printf (at run time)</text></g><path class="ed hi fadein" d="M236 152C250 120 260 90 262 86" marker-end="url(#advAh)"/>`;
            }
            // output
            s += `<rect class="bx" x="410" y="32" width="254" height="312" rx="10"/>`;
            if (P >= 2) {
              const O = [[0x401030, 'printf@plt', 'stub (PLT)', '#7d8290', 26], [0x401136, '.text  main', '0x401136 – 0x401167', COL[0], 46], [0x401168, '.text  square', '0x401168 – 0x40116d', COL[0], 40], [0x402004, '.rodata  "%d\\n"', '0x402004', COL[2], 40], [0x404018, '.data  scale', '0x404018', COL[1], 40]];
              let y = 44; O.forEach(([a, t, sub, c, h], i) => { s += `<g class="pop" style="animation-delay:${i * 0.12}s">${blk(422, y, 230, h - 4, c, t, h > 30 ? sub : '')}</g>`; y += h + 6; });
              s += `<text class="s" x="422" y="${y + 14}">.text merged: main, then square</text><text class="s" x="422" y="${y + 30}">(+ gcc's startup code, not shown)</text>`;
            } else s += `<text class="b mid" x="537" y="190" style="fill:var(--ink3)">${P === 1 ? 'symbols resolved:' : 'empty'}</text>${P === 1 ? '<text class="b mid" x="537" y="212" style="fill:var(--ink3)">now merge sections</text>' : ''}`;
            api.svg(SVG(680, 356, s)); api.refresh();
          };
          const o = ov(api, `<button class="sbtn" data-a="0">↺ Start</button><button class="sbtn pri" data-a="1">① Resolve symbols</button><button class="sbtn pri" data-a="2">② Merge sections</button>`, a => {
            const n = +a; if (n === 2 && st.lk < 1) { st.lk = 1; draw(); setTimeout(() => { st.lk = 2; draw(); }, 600); return; }
            st.lk = n; draw(); if (n === 2) api.toast('Every symbol now has a <b>final address</b>');
          });
          draw();
        },
        code: st => ({ title: st.lk >= 2 ? 'nm app (real, filtered)' : 'The linker\'s global symbol table', lines: st.lk >= 2 ? ['0000000000401136 T main', '0000000000401168 T square', '0000000000404018 D scale', '                 U printf@GLIBC_2.2.5', '', '<span class="c"># printf: still U! it is bound at run time</span>', '<span class="c"># calls go to the stub printf@plt at 401030</span>'].map(l => l.startsWith('<') ? l : esc(l)) : ['symbol   defined by   needed by', '-------  -----------  ---------', `main     main.o       (entry)`, `square   ${st.lk ? 'math.o ✓  ' : '?        '}   main.o`, `scale    ${st.lk ? 'math.o ✓  ' : '?        '}   main.o`, `printf   ${st.lk ? 'libc.so ✓ ' : '?        '}   main.o`].map(esc), hl: st.lk === 1 ? [3, 4, 5] : st.lk >= 2 ? [0, 1, 2] : [] }),
        panel: st => ({ title: ['Inputs only', 'Resolved', 'Merged'][st.lk], rows: [{ k: 'Undefined left', v: st.lk ? '0 (printf → libc)' : '3', hl: st.lk >= 1 }, { k: 'main', v: st.lk >= 2 ? '0x401136' : '?' }, { k: 'square', v: st.lk >= 2 ? '0x401168' : '?', hl: st.lk >= 2 }, { k: 'scale', v: st.lk >= 2 ? '0x404018' : '?' }], foot: 'Real addresses from <code>gcc -no-pie</code> on x86-64 Linux. Non-PIE executables load at 0x400000.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Patching the holes', tag: 'Play',
        body: `<p>main's machine code still has four <b>holes</b> of <code>00 00 00 00</code>. Each comes with a <b>relocation</b>: "put the address of <i>symbol</i> here". For x86-64 calls and <code>rip</code>-relative loads, the linker writes a distance: <b>S + A − P</b>.</p>
               <p>Click a red hole to patch it.</p>`,
        note: ['S + A − P', '<b>S</b> = the symbol\'s address, <b>A</b> = the addend (−4, because the CPU measures from the <i>end</i> of the 4-byte field), <b>P</b> = where the field itself sits. Remember <a href="#/codegen">Code generation</a>? This is the same trick, for every hole.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = `<text class="h" x="20" y="22">main IN a.out · base 0x401136</text>`;
            INS.forEach(([off, bytes, dis, r], i) => {
              const y = 34 + i * 30, done = r != null && st.rel[r], sel = r != null && st.rsel === r;
              s += `<text class="s" x="20" y="${y + 18}">${(BASE + off).toString(16)}</text>`;
              bytes.forEach((b, j) => {
                const hole = r != null && j >= bytes.length - 4, bb = hole && done ? REL[r][4][j - (bytes.length - 4)] : b;
                s += `<g ${hole ? `data-id="${r}"` : ''}><rect class="bx ${hole ? (done ? 'on pop' : 'bad') : ''}" x="${84 + j * 30}" y="${y}" width="26" height="25" rx="5" style="animation-delay:${(j - 3) * 0.06}s"/><text class="m mid" x="${97 + j * 30}" y="${y + 17}" style="font-size:12px;pointer-events:none">${bb}</text></g>`;
              });
              const txt = r != null && done ? REL[r][5] : dis;
              s += `<text class="m" x="304" y="${y + 18}" style="font-size:12px;${r != null ? (done ? 'fill:var(--accent)' : 'fill:var(--bad)') : ''}">${esc(txt)}</text>`;
              if (sel) s += `<rect x="78" y="${y - 3}" width="${bytes.length * 30 + 2}" height="31" rx="7" fill="none" stroke="var(--on)" stroke-width="2.5"/>`;
            });
            const r = REL[st.rsel], v = relVal(r);
            s += `<rect class="bx hi" x="20" y="372" width="644" height="48" rx="10"/><text class="m" x="34" y="392">${r[1]} → ${esc(r[2])}</text>`;
            s += `<text class="m" x="34" y="411">S ${hx(r[3])} + A (−4) − P ${hx(BASE + r[0])} = ${s32(v)} → bytes ${r[4].join(' ')}</text>`;
            api.svg(SVG(680, 428, s)); api.refresh();
          };
          onId(api, id => { const r = +id; st.rsel = r; if (!st.rel[r]) { st.rel[r] = true; if (st.rel.every(Boolean)) api.toast('All four holes patched: <b>main is runnable</b>'); } draw(); });
          ov(api, `<button class="sbtn pri" data-a="all">Patch all</button><button class="sbtn" data-a="reset">↺ Unpatch</button>`, a => { st.rel = st.rel.map(() => a === 'all'); draw(); }, 'top');
          draw();
        },
        code: st => {
          const L = ['$ objdump -d -r -M intel main.o', '   9: e8 00 00 00 00        call e', '        a: R_X86_64_PLT32  square-0x4', '   e: 0f af 05 00 00 00 00  imul eax,[rip+0x0]', '       11: R_X86_64_PC32   scale-0x4', '  17: 48 8d 3d 00 00 00 00  lea rdi,[rip+0x0]', '       1a: R_X86_64_PC32   .LC0-0x4', '  23: e8 00 00 00 00        call 28', '       24: R_X86_64_PLT32  printf-0x4', '', '$ objdump -d -M intel app   # after linking', '  40113f: e8 24 00 00 00        call 401168 <square>', '  401144: 0f af 05 cd 2e 00 00  imul eax,[rip+0x2ecd]', '  40114d: 48 8d 3d b0 0e 00 00  lea rdi,[rip+0xeb0]', '  401159: e8 d2 fe ff ff        call 401030 <printf@plt>'];
          return { title: 'Relocations, before and after (real)', lines: L.map(l => l.startsWith('$') ? sh(l) : esc(l)), hl: [2 + st.rsel * 2, 11 + st.rsel] };
        },
        panel: st => ({ title: 'Relocations', rows: REL.map((r, i) => ({ k: r[2].replace(/ .*/, ''), sub: r[1], v: st.rel[i] ? r[4].join(' ') : '00 00 00 00', hl: i === st.rsel })), foot: `${st.rel.filter(Boolean).length} of 4 patched. The printf call is patched to the local stub <code>printf@plt</code>, not to libc itself.` }),
      },
      // 4 ─────────────────────────────
      {
        title: 'When linking fails', tag: 'Play',
        body: `<p>The two classic linker errors come straight from symbol resolution. No definition at all: <b>undefined reference</b>. Two definitions of the same strong symbol: <b>multiple definition</b>. The compiler was happy both times, because each file was fine on its own.</p>
               <p>Add and remove object files from the link line.</p>`,
        note: ['Order matters for .a files', 'A static library (<code>libm.a</code>) is searched once, left to right, for symbols that are <i>already</i> undefined. That is why <code>gcc -lm main.o</code> can fail while <code>gcc main.o -lm</code> works.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const files = [['main.o', true, 'main', ['square', 'scale']], ['math.o', st.withMath, 'square, scale', []], ['dup.o', st.withDup, 'square', []]];
            let s = `<text class="h" x="20" y="24">LINK LINE: gcc ${files.filter(f => f[1]).map(f => f[0]).join(' ')}</text>`;
            files.forEach(([f, on, defs], i) => { const x = 20 + i * 218;
              s += `<g data-id="${i ? f : ''}"><rect class="bx ${on ? 'ac' : 'ghost'}" x="${x}" y="38" width="204" height="70" rx="12"/><text class="mb" x="${x + 14}" y="62" style="${on ? '' : 'fill:var(--ink3)'}">${f}</text><text class="s" x="${x + 14}" y="82">defines: ${defs}</text><text class="s" x="${x + 14}" y="98">${i ? (on ? 'click to remove' : 'click to add') : 'always linked'}</text></g>`; });
            const defs = { square: (st.withMath ? 1 : 0) + (st.withDup ? 1 : 0), scale: st.withMath ? 1 : 0, main: 1 };
            s += `<text class="h" x="20" y="146">GLOBAL SYMBOL TABLE</text>`;
            const rows = [['main', defs.main], ['square', defs.square], ['scale', defs.scale]];
            rows.forEach(([n, d], i) => { const y = 158 + i * 50, bad = d !== 1, c = d === 0 ? 'var(--bad)' : d > 1 ? 'var(--bad)' : 'var(--accent)';
              s += `<rect class="bx ${bad ? 'bad' : ''}" x="20" y="${y}" width="644" height="42" rx="10"/><text class="mb" x="36" y="${y + 26}">${n}</text>`;
              for (let k = 0; k < Math.max(d, 1); k++) s += `<circle cx="${180 + k * 34}" cy="${y + 21}" r="12" fill="${d ? c : 'none'}" stroke="${c}" stroke-width="2" ${d ? '' : 'stroke-dasharray="4 3"'} class="pop"/>`;
              s += `<text class="m" x="260" y="${y + 26}" style="fill:${c}">${d === 0 ? 'undefined reference ✗' : d > 1 ? 'multiple definition ✗' : 'exactly one definition ✓'}</text>`; });
            const ok = defs.square === 1 && defs.scale === 1;
            s += `<rect class="bx ${ok ? 'ac' : 'bad'}" x="20" y="320" width="644" height="44" rx="10"/><text class="b mid" x="342" y="348" style="fill:${ok ? 'var(--accent)' : 'var(--bad)'}">${ok ? 'ld: success → ./app prints 75' : 'collect2: error: ld returned 1 exit status'}</text>`;
            api.svg(SVG(680, 376, s)); api.refresh();
          };
          onId(api, id => { if (id === 'math.o') st.withMath = !st.withMath; if (id === 'dup.o') st.withDup = !st.withDup; draw(); });
          draw();
        },
        code: st => {
          const cmd = sh(`$ gcc main.o${st.withMath ? ' math.o' : ''}${st.withDup ? ' dup.o' : ''} -o app`);
          if (!st.withMath && st.withDup) return { title: 'Real ld output (trimmed)', lines: [cmd, ...["/usr/bin/ld: main.o: in function `main':", "main.c:(.text+0x11): undefined reference to `scale'", 'collect2: error: ld returned 1 exit status'].map(esc)], hl: [2] };
          if (!st.withMath) return { title: 'Real ld output (trimmed)', lines: [cmd, ...["/usr/bin/ld: main.o: in function `main':", "main.c:(.text+0xa): undefined reference to `square'", "main.c:(.text+0x11): undefined reference to `scale'", 'collect2: error: ld returned 1 exit status'].map(esc)], hl: [2, 3] };
          if (st.withDup) return { title: 'Real ld output', lines: [cmd, ...["/usr/bin/ld: dup.o: in function `square':", "dup.c:(.text+0x0): multiple definition of `square';", "  math.o:math.c:(.text+0x0): first defined here", 'collect2: error: ld returned 1 exit status'].map(esc), '', src('// dup.c'), src('int square(int x) { return x + x; }')], hl: [2, 3] };
          return { title: 'Real output', lines: [cmd, sh('$ ./app'), '75'], hl: [2] };
        },
        panel: st => ({ title: 'Link result', rows: [{ k: 'math.o', v: st.withMath ? 'linked' : 'missing', hl: !st.withMath }, { k: 'dup.o', v: st.withDup ? 'linked' : 'not linked', hl: st.withDup }, { k: 'Who reports it?', v: 'the linker, not gcc\'s compiler' }], foot: 'The <code>.text+0xa</code> in the message is exactly the relocation offset you patched in the last step.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Static vs dynamic', tag: 'Play',
        body: `<p><b>Static linking</b> copies the library code you use into your executable: one self-contained file. <b>Dynamic linking</b> leaves it in a <b>shared library</b> (<code>libc.so.6</code>) that is loaded at run time, and whose code pages are <b>shared</b> by every program using it.</p>
               <p>Switch modes and run more programs.</p>`,
        note: ['The other big win', 'With dynamic linking, a security fix in libc reaches every program at once. With static linking, every program must be rebuilt. Go and many container images still choose static, for simple deployment.'],
        scene(api) {
          const st = api.st;
          const NAMES = ['bash', 'ls', 'vim', 'git', 'sshd', 'cron', 'less', 'grep', 'make', 'top', 'curl', 'tmux'];
          const draw = () => {
            const n = st.nproc, d = st.dyn;
            let s = '';
            const cols = 6, bw = 100, bh = d ? 54 : 78;
            for (let i = 0; i < n; i++) { const x = 20 + (i % cols) * 108, y = 18 + Math.floor(i / cols) * (bh + 14);
              s += `<g class="pop" style="animation-delay:${i * 0.03}s"><rect class="bx" x="${x}" y="${y}" width="${bw}" height="${bh}" rx="9"/><text class="m" x="${x + 10}" y="${y + 20}">${NAMES[i]}</text><rect x="${x + 10}" y="${y + 28}" width="${bw - 20}" height="14" rx="4" fill="${COL[0]}" opacity=".8"/><text class="s w" x="${x + 14}" y="${y + 39}" style="fill:#fff;font-size:10px">own code</text>`;
              if (!d) s += `<rect x="${x + 10}" y="${y + 46}" width="${bw - 20}" height="24" rx="4" fill="${COL[3]}" opacity=".85"/><text class="s" x="${x + 14}" y="${y + 62}" style="fill:#fff;font-size:10px">libc copy</text>`;
              s += `</g>`;
              if (d) s += `<path class="ed ac" d="M${x + bw / 2} ${y + bh}L340 300" opacity=".5"/>`; }
            if (d) s += `<g class="pop"><rect x="230" y="296" width="220" height="40" rx="10" fill="${COL[3]}"/><text class="mb mid w" x="340" y="322">libc.so.6 (one copy)</text></g>`;
            const per = d ? 0.016 : 0.84, shared = d ? 2.1 : 0, tot = n * per + shared;
            const sc = 300 / (12 * 0.84);
            s += `<text class="h" x="20" y="372">MEMORY FOR CODE</text><rect x="170" y="358" width="${Math.max(3, tot * sc)}" height="20" rx="5" fill="${d ? 'var(--accent)' : 'var(--bad)'}"/><text class="m" x="${180 + tot * sc}" y="373">≈ ${tot.toFixed(1)} MB</text>`;
            api.svg(SVG(680, 392, s)); api.refresh();
          };
          const ctl = () => `<button class="sbtn ${st.dyn ? '' : 'pri'}" data-a="s">Static</button><button class="sbtn ${st.dyn ? 'pri' : ''}" data-a="d">Dynamic</button><span class="slider">programs <input type="range" min="1" max="12" value="${st.nproc}" data-k><b>${st.nproc}</b></span>`;
          const wire = () => { const i = o.querySelector('[data-k]'); i.oninput = () => { st.nproc = +i.value; i.nextElementSibling.textContent = st.nproc; draw(); }; };
          const o = ov(api, ctl(), a => { st.dyn = a === 'd'; o.innerHTML = ctl(); wire(); draw(); });
          wire(); draw();
        },
        code: st => ({ title: 'Real files on this machine', lines: ['$ gcc main.o math.o -o app', '$ gcc -static main.o math.o -o app_static', '$ ls -l app app_static', '  16112  app', ' 856896  app_static      # 53× bigger', '', '$ ldd app', '  linux-vdso.so.1 (0x00007fecee98a000)', '  libc.so.6 => /usr/lib/libc.so.6 (0x00007fecee600000)', '  /lib64/ld-linux-x86-64.so.2 (0x00007fecee98c000)', '$ ldd app_static', '  not a dynamic executable'].map(l => l.startsWith('$') ? sh(l) : esc(l).replace(/(#.*)$/, '<span class="c">$1</span>')), hl: st.dyn ? [3, 7, 8] : [4, 11] }),
        panel: st => ({ title: st.dyn ? 'Dynamic' : 'Static', rows: [{ k: 'Executable size', v: st.dyn ? '16 KB' : '837 KB', hl: true }, { k: 'libc in memory', v: st.dyn ? '1 shared copy' : st.nproc + ' copies' }, { k: 'Startup', v: st.dyn ? 'ld.so must load + bind' : 'slightly faster' }, { k: 'libc security fix', v: st.dyn ? 'update one file' : 'rebuild everything' }], foot: 'Sizes are real. Memory figures are estimates for <b>different</b> programs: two copies of the <i>same</i> binary share its pages either way.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'PLT & GOT: lazy binding', tag: 'Play',
        body: `<p>Where is <code>printf</code>? libc lands at a different address every run, so the call goes to a stub, <code>printf@plt</code>, which jumps through a pointer in the <b>GOT</b> (global offset table). At first that pointer leads to the <b>resolver</b> in <code>ld.so</code>, which finds printf and <b>overwrites</b> the GOT slot.</p>
               <p>Call printf a few times and watch the path get shorter.</p>`,
        note: ['Lazy or now?', 'Binding on the first call is <b>lazy binding</b>. Many distributions now link with <code>-z now</code> (full RELRO): every slot is filled at startup and the GOT is made read-only, so an attacker cannot overwrite it. Try <code>LD_BIND_NOW=1 ./app</code>.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const N = { main: [20, 40, 'main', 'call printf@plt'], plt: [250, 40, 'printf@plt', 'jmp [GOT slot]'], got: [480, 40, 'GOT slot 0x404000', ''], p0: [250, 170, 'PLT0 + push 0', 'push link_map; jmp resolver'], res: [480, 170, 'ld.so resolver', 'look up "printf"'], pf: [250, 300, 'printf in libc.so.6', '0x7f…b6f0'] };
          let path = [], busy = false;
          const draw = () => {
            let s = '';
            const E = (a, b, d, cls) => s += `<path class="ed ${cls}" d="${d}" marker-end="url(#${cls.includes('hi') || cls.includes('flow') ? 'advAh' : 'advA'})"/>`;
            const lit = k => path.includes(k);
            const cur = path[path.length - 1];
            E('main', 'plt', 'M200 66H246', lit('plt') ? 'hi' : '');
            E('plt', 'got', 'M430 66H476', lit('got') ? 'hi' : '');
            const resolved = st.got !== 0x401036;
            E('got', 'p0', 'M560 92C560 140 450 150 434 172', !resolved ? (lit('p0') ? 'hi' : '') : 'dash');
            E('p0', 'res', 'M430 196H476', lit('res') ? 'hi' : '');
            E('res', 'pf', 'M560 222C560 300 470 320 434 322', lit('pf') && !lit('direct') ? 'hi' : 'dash');
            E('got', 'pf', 'M650 92C676 200 620 330 434 330', resolved ? (lit('direct') ? 'hi' : 'ac') : 'dash');
            Object.entries(N).forEach(([k, [x, y, t, sub]]) => {
              const on = k === cur;
              s += `<rect class="bx ${on ? 'hi' : lit(k) ? 'ac' : ''}" x="${x}" y="${y}" width="180" height="52" rx="10"/><text class="m" x="${x + 12}" y="${y + 22}">${t}</text>`;
              if (k === 'got') s += `<text class="m ${st.flash ? 'pop' : ''}" x="${x + 12}" y="${y + 42}" style="fill:${resolved ? 'var(--accent)' : 'var(--bad)'}">→ ${resolved ? '0x7f…b6f0 (printf)' : '0x401036 (plt+6)'}</text>`;
              else s += `<text class="s" x="${x + 12}" y="${y + 41}">${sub}</text>`;
              if (on) s += `<circle cx="${x + 168}" cy="${y + 12}" r="7" class="onc pulse"/>`;
            });
            s += `<text class="s" x="20" y="130">${st.calls ? `call #${st.calls}: ${st.at}` : 'press Call printf()'}</text>`;
            s += `<text class="s" x="20" y="150">resolver runs: ${st.resolves}</text>`;
            api.svg(SVG(680, 370, s)); api.refresh();
          };
          const run = () => {
            if (busy) return; busy = true; st.calls++; st.flash = false;
            const lazy = st.got === 0x401036;
            const seq = lazy ? ['main', 'plt', 'got', 'p0', 'res', 'pf'] : ['main', 'plt', 'got', 'direct', 'pf'];
            st.at = lazy ? 'slow path through the resolver' : 'fast path: GOT points at printf';
            path = []; let i = 0;
            T.every(420, () => {
              if (i >= seq.length) { T.clear(); busy = false; if (lazy) api.toast('GOT slot overwritten: next call goes <b>straight to printf</b>'); draw(); return; }
              path.push(seq[i]); st.ph = seq[i];
              if (seq[i] === 'res') { st.got = 0x7f37a125b6f0; st.resolves++; st.flash = true; }
              i++; draw();
            });
          };
          ov(api, `<button class="sbtn pri" data-a="call">▶ Call printf()</button><button class="sbtn" data-a="reset">↺ New process</button>`, a => { if (a === 'call') run(); else { T.clear(); busy = false; path = []; st.got = 0x401036; st.calls = 0; st.resolves = 0; st.ph = ''; draw(); } });
          draw();
        },
        code: st => {
          const ph = st.ph, map = { plt: 'jmp', got: 'jmp', p0: 'p0a', res: 'p0b', direct: 'jmp' };
          const L = PLT.map(([l, k]) => k === 'got' && st.got !== 0x401036 ? ' 403ff8 00000000 00000000 <span class="n">f0b6 25a1 377f 0000</span>  <span class="c"># now printf</span>' : l.startsWith('$') ? sh(l) : asm(l));
          const hl = PLT.map(([, k], i) => (k && (map[ph] === k || (ph === 'p0' && (k === 'push' || k === 'j0')))) ? i : -1).filter(i => i >= 0);
          return { title: 'objdump -d -M intel app: the .plt (real)', lines: L, hl: ph === 'got' ? [10] : hl };
        },
        panel: st => ({ title: 'GOT[printf]', rows: [{ k: 'Slot address', v: '0x404000' }, { k: 'Holds', v: st.got === 0x401036 ? '0x401036 (back into PLT)' : '0x7f37a125b6f0', hl: true }, { k: 'Calls', v: st.calls }, { k: 'Resolver runs', v: st.resolves }], foot: 'Initial GOT bytes are real: <code>36 10 40 00</code> is 0x401036, the <code>push 0x0</code> right after the jmp. The libc address is from one real run; ASLR changes it every time.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'The loader, and ASLR', tag: 'Deep dive',
        body: `<p><code>execve("./app")</code>: the kernel reads the ELF <b>program headers</b>, <b>maps</b> each <code>LOAD</code> segment (read-only, read+execute, read+write), maps the interpreter <code>ld-linux-x86-64.so.2</code> and jumps to it. <b>ld.so</b> maps <code>libc.so.6</code>, applies relocations, then runs <code>_start</code> → <code>main</code>.</p>
               <p>Step through, then run again: with <b>PIE</b> + <b>ASLR</b> everything moves.</p>`,
        note: ['Why randomise?', 'If an attacker cannot predict where code lives, a memory-corruption bug is much harder to turn into an exploit. <b>PIE</b> (position-independent executable) lets the kernel move your program too, not just the libraries. Most distributions build PIE by default.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const B = st.B, k = st.ld;
            const R = [
              [1, 'app  r--  headers', B.exe, COL[4]], [1, 'app  r-x  .text', B.exe + 0x1000, COL[0]], [1, 'app  r--  .rodata', B.exe + 0x2000, COL[2]], [1, 'app  rw-  .data .bss', B.exe + 0x3000, COL[1]],
              [3, '[heap]', B.exe + 0x3000 + B.heapGap, '#7d8290'],
              [3, 'ld-linux-x86-64.so.2', B.lib + 0x3bd000, COL[5]], [2, '[stack]', B.stack, COL[6]],
              [4, 'libc.so.6  r-x', B.lib, COL[3]],
            ];
            const PH = ['execve: read ELF headers', 'map the 4 LOAD segments', 'map stack, jump to ld.so', 'ld.so maps libc.so.6', 'relocate, _start → main()'], WHY = ['the kernel reads the ELF header and program headers', 'kernel: mmap each LOAD segment with its R/W/X flags', 'kernel: map the stack and the INTERP, then jump to ld.so', 'ld.so: load each DT_NEEDED library (libc.so.6)', 'ld.so: apply relocations, RELRO, then jump to _start'];
            let s = `<text class="h" x="20" y="22">VIRTUAL ADDRESS SPACE (high ↑)</text>`;
            const vis = R.filter(r => r[0] <= k).sort((a, b) => b[2] - a[2]);
            vis.forEach(([, n, a, c], i) => { const y = 34 + i * 36;
              s += `<g class="pop"><rect x="20" y="${y}" width="250" height="30" rx="6" fill="${c}" opacity=".88"/><text class="m w" x="30" y="${y + 20}" style="fill:#fff;font-size:12px">${n}</text></g><text class="m" x="282" y="${y + 20}">0x${h12(a)}</text>`; });
            if (!vis.length) s += `<text class="s" x="20" y="60">(nothing mapped yet)</text>`;
            PH.forEach((p, i) => { const y = 34 + i * 40, on = i === k, done = i < k;
              s += `<g data-id="${i}"><rect class="bx ${on ? 'hi' : done ? 'ac' : ''}" x="430" y="${y}" width="234" height="34" rx="8"/><text class="s" x="442" y="${y + 21}" style="fill:var(--ink)">${i + 1}. ${esc(p)}</text></g>`; });
            const ws = WHY[k].split(' '), ln = ['']; ws.forEach(w => { if ((ln[ln.length - 1] + ' ' + w).length > 34) ln.push(w); else ln[ln.length - 1] = (ln[ln.length - 1] + ' ' + w).trim(); });
            ln.forEach((l, i) => s += `<text class="s" x="430" y="${244 + i * 16}" style="fill:var(--ink)">${esc(l)}</text>`);
            s += `<text class="m" x="430" y="300">run #${st.runs} · ${st.pie ? 'PIE' : 'no-PIE'}</text><text class="s" x="430" y="318">main = 0x${(B.exe + (st.pie ? 0x1159 : 0x1156)).toString(16)}</text>`;
            api.svg(SVG(680, 330, s)); api.refresh();
          };
          const ctl = () => `<button class="sbtn pri" data-a="next">Next ▸</button><button class="sbtn" data-a="run">🎲 Run again</button><button class="sbtn ${st.pie ? 'pri' : ''}" data-a="pie">${st.pie ? 'PIE ✓' : 'no-PIE'}</button>`;
          const o = ov(api, ctl(), a => {
            if (a === 'next') st.ld = (st.ld + 1) % 5;
            if (a === 'run') { st.B = newBases(st.pie); st.runs++; st.ld = 4; api.toast(st.pie ? 'New run, <b>new addresses</b> for everything' : 'no-PIE: the program stays at <b>0x400000</b>; libs and stack still move'); }
            if (a === 'pie') { st.pie = !st.pie; st.B = newBases(st.pie); st.runs++; o.innerHTML = ctl(); }
            draw();
          });
          onId(api, i => { st.ld = +i; draw(); });
          draw();
        },
        code: st => st.ld < 2
          ? { title: 'readelf -lW app (PIE build, real, trimmed)', lines: ['  Type     Offset   VirtAddr  FileSiz  MemSiz   Flg', '  PHDR     0x000040 0x0000040 0x000348 0x000348 R', '  INTERP   0x0003ac 0x00003ac 0x00001c 0x00001c R', '      [Requesting program interpreter: /lib64/ld-linux-x86-64.so.2]', '  LOAD     0x000000 0x0000000 0x000638 0x000638 R', '  LOAD     0x001000 0x0001000 0x000181 0x000181 R E', '  LOAD     0x002000 0x0002000 0x0001a8 0x0001a8 R', '  LOAD     0x002dd0 0x0003dd0 0x00024c 0x000250 RW', '  DYNAMIC  0x002de0 0x0003de0 0x0001e0 0x0001e0 RW', '  GNU_STACK                                    RW', '  GNU_RELRO 0x002dd0 0x0003dd0 0x000230 0x000230 R'].map(esc), hl: st.ld === 0 ? [2, 3] : [4, 5, 6, 7] }
          : { title: 'cat /proc/self/maps (real run, trimmed)', lines: ['5581fc524000-5581fc525000 r--p  ./maps', '5581fc525000-5581fc526000 r-xp  ./maps', '5581fc526000-5581fc527000 r--p  ./maps', '5581fc528000-5581fc529000 rw-p  ./maps', '55821cd9a000-55821cdbb000 rw-p  [heap]', '7f4127e00000-7f4127e24000 r--p  /usr/lib/libc.so.6', '7f4127e24000-7f4127f9c000 r-xp  /usr/lib/libc.so.6', '7f4128016000-7f4128018000 rw-p  /usr/lib/libc.so.6', '7f41281bb000-7f41281bd000 r-xp  [vdso]', '7f41281be000-7f41281eb000 r-xp  /usr/lib/ld-linux-x86-64.so.2', '7fff59eb7000-7fff59ed9000 rw-p  [stack]'].map(esc), hl: st.ld === 3 ? [5, 6, 7] : st.ld === 2 ? [9, 10] : [1] },
        panel: st => ({ title: 'Three real runs of one PIE program', rows: [{ k: 'run 1', sub: 'main', v: '0x5594f1c2a159' }, { k: 'run 2', sub: 'main', v: '0x56344f918159' }, { k: 'run 3', sub: 'main', v: '0x5600ea44a159' }, { k: 'no-PIE', sub: 'main', v: '0x401156 always', hl: !st.pie }], foot: 'The last 3 hex digits (<code>159</code>) never change: ASLR moves whole 4 KB pages. The addresses in the scene are random each run, like the real thing.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Separate compilation leaves undefined symbols and holes; the linker <b>resolves</b>, <b>merges</b> and <b>relocates</b>. Shared libraries are bound at run time through the PLT and GOT, and the loader maps it all at random addresses. Next: <b>inside LLVM</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: '<code>nm main.o</code> shows <code>U square</code>. What does U mean?', o: ['square is unused', 'square is used here but defined elsewhere', 'square is a user function', 'square is unsigned'], a: 1, why: 'U = undefined in this object. The linker must find exactly one definition.' },
          { q: 'Why does a relocation for <code>call</code> use an addend of −4?', o: ['Alignment', 'The CPU measures the jump from the end of the 4-byte field', 'Calls are always 4 bytes back', 'It skips the opcode'], a: 1, why: 'rel32 is relative to the next instruction, which starts 4 bytes after the field.' },
          { q: 'On the first call to printf with lazy binding, the GOT slot points to…', o: ['printf in libc', 'back into the PLT stub, which calls the resolver', 'NULL', 'main'], a: 1, why: 'The resolver then overwrites the slot so later calls go straight to printf.' },
        ],
        scene(api) {
          let s = '';
          [['main.o', 30, COL[0]], ['math.o', 110, COL[1]], ['libc.so.6', 190, COL[3]]].forEach(([n, y, c]) => s += `<rect x="40" y="${y}" width="160" height="56" rx="10" fill="${c}" opacity=".85"/><text class="mb mid w" x="120" y="${y + 33}">${n}</text>`);
          s += `<path class="ed ac" d="M204 58C260 58 260 130 300 130" marker-end="url(#advAa)"/><path class="ed ac" d="M204 138H300" marker-end="url(#advAa)"/><path class="ed dash" d="M204 218C260 218 260 150 300 146" marker-end="url(#advA)"/>`;
          s += `<rect class="bx ac" x="304" y="100" width="130" height="76" rx="12"/><text class="mb mid" x="369" y="134">ld</text><text class="s mid" x="369" y="154">resolve · merge</text><text class="s mid" x="369" y="168">relocate</text>`;
          s += `<path class="ed ac" d="M438 138H490" marker-end="url(#advAa)"/><rect class="bx hi" x="494" y="108" width="150" height="60" rx="12"/><text class="mb mid" x="569" y="136">a.out</text><text class="s mid" x="569" y="155">+ ld.so at run time</text>`;
          api.svg(SVG(680, 270, s));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Symbol table', sub: 'T / D / U', v: 'nm' }, { k: 'Resolution', sub: 'one definition each', v: 'or an error' }, { k: 'Relocation', sub: 'S + A − P', v: 'patch holes' }, { k: 'Dynamic linking', sub: 'PLT + GOT', v: 'lazy binding' }, { k: 'Loader', sub: 'execve + ld.so', v: 'ASLR / PIE' }], foot: 'Next up: <b>Inside LLVM</b>.' }),
      },
    ],
  });
})();
