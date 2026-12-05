// Lesson · Calling Conventions & Code Generation (Compiler Craft)
(() => {
  // ---------- shared helpers for the back-end lessons (guarded: load order is not guaranteed) ----------
  window.BK = window.BK || (() => {
    const css = document.createElement('style');
    css.textContent = `
      svg.bk text{font:600 13px var(--sans);fill:var(--ink)} svg.bk .m{font:600 13px var(--mono)} svg.bk .mb{font:800 14px var(--mono)}
      svg.bk .s{font:600 11px var(--mono);fill:var(--ink2)} svg.bk .b{font:800 15px var(--sans)} svg.bk .h{font:800 12px var(--sans);letter-spacing:.08em;fill:var(--ink2)}
      svg.bk .w{fill:#fff} svg.bk .dk{fill:#17181c} svg.bk .mid{text-anchor:middle} svg.bk .end{text-anchor:end}
      svg.bk .bx{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg.bk .bx.alt{fill:var(--panel2)}
      svg.bk .bx.hi{fill:var(--on-soft);stroke:var(--on);stroke-width:2} svg.bk .bx.ac{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
      svg.bk .bx.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg.bk .bx.ink{fill:var(--ink);stroke:var(--ink)}
      svg.bk .bx.on{fill:var(--on);stroke:var(--on)} svg.bk .bx.acc{fill:var(--accent);stroke:var(--accent)} svg.bk .bx.red{fill:var(--bad);stroke:var(--bad)}
      svg.bk .bx.on+text.m,svg.bk .bx.on+text.mb{fill:#2a1d00}
      svg.bk .dead{opacity:.32} svg.bk .strike{stroke:var(--bad);stroke-width:2}
      svg.bk .ed{fill:none;stroke:var(--ink3);stroke-width:2} svg.bk .ed.hi{stroke:var(--on);stroke-width:3} svg.bk .ed.ac{stroke:var(--accent);stroke-width:3}
      svg.bk .ed.bad{stroke:var(--bad);stroke-width:2.5;stroke-dasharray:6 4} svg.bk .ed.dash{stroke-dasharray:5 4}
      svg.bk .ed.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:9 7;animation:flow .5s linear infinite}
      svg.bk .arh{fill:var(--ink3)} svg.bk .arh.hi{fill:var(--on)} svg.bk .arh.ac{fill:var(--accent)}
      svg.bk [data-id]{cursor:pointer} svg.bk [data-id]:hover .bx,svg.bk [data-id]:hover .nd{stroke:var(--accent);stroke-width:2.5}
      svg.bk .nd{stroke:var(--ink);stroke-width:1.6}
      svg.bk .pop{animation:bkpop .4s cubic-bezier(.2,1.5,.4,1);transform-box:fill-box;transform-origin:center}
      @keyframes bkpop{from{transform:scale(.6);opacity:0}}
      svg.bk .fadein{animation:bkfade .5s ease-out} @keyframes bkfade{from{opacity:0}}
      svg.bk .flash{animation:bkflash .9s ease-out} @keyframes bkflash{0%,30%{fill:var(--on)}}
      svg.bk .slide{animation:bkslide .6s cubic-bezier(.2,.9,.3,1)} @keyframes bkslide{from{transform:translate(var(--dx,0px),var(--dy,0px))}}
      svg.bk .blink{animation:blink 1.1s infinite}
    `;
    document.head.appendChild(css);
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const SVG = (w, h, s) => `<svg class="scene bk" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="bkA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh"/></marker>
      <marker id="bkAh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh hi"/></marker>
      <marker id="bkAa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arh ac"/></marker></defs>${s}</svg>`;
    // syntax colouring for the code panel: x86 assembly (Intel syntax)
    const asm = l => {
      const i = l.indexOf(';'), code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
      let h = esc(code).replace(/^(\s*)([.\w]+:)/, '$1<span class="s">$2</span>').replace(/^(\s*)([a-z]+)(?=\s|$)/, '$1<span class="k">$2</span>')
        .replace(/(^|[^\w>#])(-?(?:0x[0-9a-f]+|\d+))\b/g, '$1<span class="n">$2</span>');
      return h + (com ? `<span class="c">${esc(com)}</span>` : '');
    };
    // three-address code / Mini / C
    const KW = /\b(let|fn|if|else|while|return|print|true|false|goto|int|bool|void|call|param|for|function|const|await|def|while|in|not)\b/g;
    const src = l => {
      const i = l.indexOf('//'), code = i < 0 ? l : l.slice(0, i), com = i < 0 ? '' : l.slice(i);
      return esc(code).replace(KW, '<span class="k">$1</span>').replace(/(^|[^\w])(\d+)\b/g, '$1<span class="n">$2</span>') + (com ? `<span class="c">${esc(com)}</span>` : '');
    };
    const timers = api => {
      const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
      api.onLeave(clear);
      return { after: (ms, f) => ids.push(setTimeout(f, ms)), every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
    };
    // overlay with delegated clicks on [data-a]
    const ov = (api, html, fn, pos = 'bottom') => { const o = api.overlay(html, pos); o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fn(b.dataset.a, b, o); }); return o; };
    // a second, independent overlay (e.g. top + bottom rows of controls)
    const ov2 = (api, html, fn, pos = 'top') => { const o = document.createElement('div'); o.className = 'overlay ' + pos; o.innerHTML = html; api.stage.parentElement.appendChild(o); api.onLeave(() => o.remove()); o.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fn(b.dataset.a, b, o); }); return o; };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const COL = ['#4d8dff', '#f4a51c', '#3ccf6e', '#e0569b', '#a07cff', '#22b8cf', '#ff7a45', '#c0ca33'];
    return { esc, SVG, asm, src, timers, ov, ov2, onId, COL };
  })();
  const { esc, SVG, asm, src, timers, ov, ov2, onId, COL } = window.BK;

  // ---------- step 1: a tiny real code generator for one Mini function (-O0 style) ----------
  const PV = { a: 'rbp-4', b: 'rbp-8', c: 'rbp-12' }, AREG = { a: 'edi', b: 'esi', c: 'edx' };
  function parse(src) {
    const toks = src.match(/\d+|[a-z_]\w*|[-+*()]|\S/gi) || []; let p = 0;
    const peek = () => toks[p];
    function atom() { const t = toks[p++]; if (t == null) throw new Error('expression ends too early');
      if (/^\d+$/.test(t)) return { t: 'n', k: +t }; if (PV[t]) return { t: 'v', v: t };
      if (t === '(') { const e = add(); if (toks[p++] !== ')') throw new Error('missing ")"'); return e; }
      throw new Error(/^[a-z]/i.test(t) ? `unknown name "${t}" (use a, b, c)` : `unexpected "${t}"`); }
    function mul() { let l = atom(); while (peek() === '*') { p++; l = { t: 'b', op: '*', l, r: atom() }; } return l; }
    function add() { let l = mul(); while (peek() === '+' || peek() === '-') { const op = toks[p++]; l = { t: 'b', op, l, r: mul() }; } return l; }
    const e = add(); if (p < toks.length) throw new Error(`unexpected "${toks[p]}"`); return e;
  }
  const REGS = ['eax', 'edx', 'ecx', 'esi', 'edi', 'r8d'], MN = { '+': 'add', '-': 'sub', '*': 'imul' };
  const used = (e, s = new Set()) => { if (e.t === 'v') s.add(e.v); if (e.t === 'b') { used(e.l, s); used(e.r, s); } return s; };
  function compile(src) {
    const e = parse(src), out = [];
    out.push(['push rbp', 'pro'], ['mov rbp, rsp', 'pro']);
    ['a', 'b', 'c'].forEach(v => out.push([`mov DWORD PTR [${PV[v]}], ${AREG[v]}`, 'par']));
    const operand = n => n.t === 'n' ? String(n.k) : `DWORD PTR [${PV[n.v]}]`;
    (function gen(n, r) {
      if (n.t !== 'b') return out.push([`mov ${REGS[r]}, ${operand(n)}`, 'body']);
      gen(n.l, r);
      if (n.r.t !== 'b') out.push([n.op === '*' && n.r.t === 'n' ? `imul ${REGS[r]}, ${REGS[r]}, ${n.r.k}` : `${MN[n.op]} ${REGS[r]}, ${operand(n.r)}`, 'body']);
      else { if (r + 1 >= REGS.length) throw new Error('expression too deep for this tiny compiler'); gen(n.r, r + 1); out.push([`${MN[n.op]} ${REGS[r]}, ${REGS[r + 1]}`, 'body']); }
    })(e, 0);
    out.push(['pop rbp', 'epi'], ['ret', 'epi']);
    return out;
  }
  const GRP = { pro: ['Prologue', '#4d8dff', 'save the caller\'s rbp, then make rbp point at this frame'], par: ['Spill arguments', '#a07cff', 'copy edi, esi, edx into stack slots (the -O0 habit)'], body: ['Body', '#f4a51c', 'compute the return value into eax'], epi: ['Epilogue', '#3ccf6e', 'restore rbp and return: the result is already in eax'] };

  // ---------- step 5: stepping main → add(2, 3) → printf, the real gcc -O0 code ----------
  const LST = [
    ['main', '40114a', 'push rbp'], ['main', '40114b', 'mov rbp, rsp'], ['main', '40114e', 'mov esi, 3'], ['main', '401153', 'mov edi, 2'], ['main', '401158', 'call 401136 <add>'],
    ['add', '401136', 'push rbp'], ['add', '401137', 'mov rbp, rsp'], ['add', '40113a', 'mov DWORD PTR [rbp-4], edi'], ['add', '40113d', 'mov DWORD PTR [rbp-8], esi'], ['add', '401140', 'mov edx, DWORD PTR [rbp-4]'],
    ['add', '401143', 'mov eax, DWORD PTR [rbp-8]'], ['add', '401146', 'add eax, edx'], ['add', '401148', 'pop rbp'], ['add', '401149', 'ret'],
    ['main', '40115d', 'mov esi, eax'], ['main', '40115f', 'mov edi, 0x402004    ; "%d\\n"'], ['main', '401164', 'mov eax, 0'], ['main', '401169', 'call printf'], ['main', '40116e', 'mov eax, 0'], ['main', '401173', 'pop rbp'], ['main', '401174', 'ret'],
  ];
  const S0 = () => ({ pc: 0, rsp: 0xe018, rbp: 0xe0f0, rdi: 1, rsi: 0xe108, rax: 0x401136, rdx: 0xe118, mem: { 0xe018: ['libc ret', 'return address into libc'] }, out: '', ch: [] });
  function cpuStep(S) {
    if (S.pc >= LST.length) return; const ins = LST[S.pc][2], ch = []; S.ch = ch;
    const push = (v, why) => { S.rsp -= 8; S.mem[S.rsp] = [v, why]; ch.push('rsp'); };
    const pop = () => { const v = S.mem[S.rsp][0]; delete S.mem[S.rsp]; S.rsp += 8; ch.push('rsp'); return v; };
    let next = S.pc + 1;
    switch (S.pc) {
      case 0: case 5: push(S.rbp, 'saved rbp'); break;
      case 1: case 6: S.rbp = S.rsp; ch.push('rbp'); break;
      case 2: S.rsi = 3; ch.push('rsi'); break; case 3: S.rdi = 2; ch.push('rdi'); break;
      case 4: push(0x40115d, 'return address'); next = 5; break;
      case 7: S.mem[S.rbp - 4] = [S.rdi, 'a (red zone)']; ch.push('m' + (S.rbp - 4)); break;
      case 8: S.mem[S.rbp - 8] = [S.rsi, 'b (red zone)']; ch.push('m' + (S.rbp - 8)); break;
      case 9: S.rdx = S.mem[S.rbp - 4][0]; ch.push('rdx'); break; case 10: S.rax = S.mem[S.rbp - 8][0]; ch.push('rax'); break;
      case 11: S.rax += S.rdx; ch.push('rax'); break;
      case 12: case 19: S.rbp = pop(); ch.push('rbp'); break;
      case 13: pop(); next = 14; break;
      case 14: S.rsi = S.rax; ch.push('rsi'); break; case 15: S.rdi = 0x402004; ch.push('rdi'); break; case 16: S.rax = 0; ch.push('rax'); break;
      case 17: S.out = String(S.rsi); S.rax = 2; S.rdx = 0; ch.push('rax', 'rdx'); break; // printf returns the number of chars printed ("5\n")
      case 18: S.rax = 0; ch.push('rax'); break;
      case 20: pop(); S.done = true; break;
    }
    S.pc = next;
  }
  const hx = v => typeof v === 'number' ? (v >= 0xe000 && v < 0xe200 ? '0x7fff…' + v.toString(16) : v > 0xffff ? '0x' + v.toString(16) : String(v)) : v;

  // ---------- object file → executable (real bytes from gcc + objdump) ----------
  const OBJ = [
    ['0000000000000014 <main>:', ''], ['  14: 55              push rbp', ''], ['  15: 48 89 e5        mov rbp,rsp', ''], ['  18: be 03 00 00 00  mov esi,0x3', ''], ['  1d: bf 02 00 00 00  mov edi,0x2', ''],
    ['  22: e8 00 00 00 00  call 27 <main+0x13>', 'r'], ['        23: R_X86_64_PLT32  add-0x4', 'r'], ['  27: 89 c6           mov esi,eax', ''], ['  29: bf 00 00 00 00  mov edi,0x0', 'r'], ['        2a: R_X86_64_32  .rodata', 'r']];
  const EXE = [
    ['000000000040114a <main>:', ''], ['  40114a: 55              push rbp', ''], ['  40114b: 48 89 e5        mov rbp,rsp', ''], ['  40114e: be 03 00 00 00  mov esi,0x3', ''], ['  401153: bf 02 00 00 00  mov edi,0x2', ''],
    ['  401158: e8 d9 ff ff ff  call 401136 <add>', 'r'], ['  40115d: 89 c6           mov esi,eax', ''], ['  40115f: bf 04 20 40 00  mov edi,0x402004', 'r']];
  const SECT = [['.text', 63, 'code: add, main', '#4d8dff'], ['.rodata', 4, '"%d\\n" for printf', '#3ccf6e'], ['.data', 0, 'globals (none)', '#f4a51c'], ['.bss', 0, 'zeroed globals (none)', '#ff7a45'], ['.rela.text', 72, '3 relocations', '#e0569b'], ['.symtab', 144, 'add, main, printf', '#a07cff'], ['.strtab', 21, 'symbol names', '#22b8cf']];

  Course.register({
    id: 'codegen',
    state: () => ({ src: 'a * b + c', grp: 'body', err: '', loc: 2, call: false, nargs: 8, sv: 'ebx', calls: 3, clob: null, cpu: S0(), stage: 0, linked: false }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A whole function', tag: 'Concept',
        body: `<p>Code generation glues everything into a complete function. Every function has the same frame: a <b>prologue</b> that sets up the stack frame, the <b>body</b>, and an <b>epilogue</b> that undoes it and returns.</p>
               <p>Edit the return expression. Our tiny compiler emits <code>-O0</code>-style x86-64, as gcc does without optimisation. Click a coloured group.</p>`,
        note: ['Why spill the arguments?', 'At <code>-O0</code> every variable gets a home in memory, so a debugger can always find it. With <code>-O2</code>, <code>add(a, b)</code> becomes a single <code>lea eax, [rdi+rsi]</code>.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = `<text class="m" x="30" y="34">fn f(a: int, b: int, c: int): int { return ${esc(st.src)}; }</text>`;
            try {
              const L = compile(st.src); st.err = ''; let y = 56, prev = null;
              L.forEach(([l, g]) => { if (g !== prev) { y += 8; const n = L.filter(x => x[1] === g).length, G = GRP[g];
                  s += `<g data-id="${g}"><rect class="bx" x="30" y="${y - 4}" width="620" height="${n * 26 + 8}" rx="10" style="stroke:${G[1]};stroke-width:${st.grp === g ? 3.5 : 1.5};fill:color-mix(in srgb,${G[1]} ${st.grp === g ? 22 : 8}%,var(--panel))"/><text class="b" x="450" y="${y + 17}" style="fill:${G[1]}">${G[0]}</text></g>`; prev = g; }
                s += `<text class="m" x="50" y="${y + 17}" style="pointer-events:none">${esc(l)}</text>`; y += 26; });
              s += `<text class="s" x="30" y="${y + 30}">${L.length} instructions · result returned in eax (System V)</text>`;
              api.svg(SVG(680, y + 44, s));
            } catch (e) { st.err = e.message; api.svg(SVG(680, 300, s + `<text class="b mid" x="340" y="150" style="fill:var(--bad)">${esc(e.message)}</text>`)); }
            api.refresh();
          };
          const o = ov(api, `<span class="s" style="font:700 14px var(--mono)">return</span><input class="sinput" data-src value="${esc(st.src)}" spellcheck="false" style="width:240px"><button class="sbtn" data-a="a + b">a + b</button><button class="sbtn" data-a="(a + 1) * (b - c)">(a+1)*(b-c)</button>`, a => { st.src = a; inp.value = a; draw(); });
          const inp = o.querySelector('[data-src]'); inp.oninput = () => { st.src = inp.value; draw(); };
          onId(api, g => { st.grp = g; draw(); });
          draw();
        },
        code: st => { try { const L = compile(st.src); return { title: 'Our compiler\'s output', lines: ['f:', ...L.map(([l]) => '  ' + l)].map(asm), hl: L.map((x, i) => x[1] === st.grp ? i + 1 : -1).filter(i => i >= 0) }; } catch (e) { return { title: 'Error', lines: ['; ' + esc(e.message)] }; } },
        panel: st => { const G = GRP[st.grp]; return { title: G[0], rows: [{ k: 'Job', v: '' }, { k: G[2], v: '' }, { k: 'Arguments arrive in', v: 'edi esi edx' }, { k: 'Return value in', v: 'eax', hl: true }], foot: 'Real gcc -O0 output for <code>add</code> has exactly this shape: 2 prologue, 2 spills, 3 body, 2 epilogue.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'The stack frame', tag: 'Concept',
        body: `<p>Each call gets a <b>stack frame</b>. The <b>return address</b> (pushed by <code>call</code>) sits at <code>[rbp+8]</code>, the caller's saved <code>rbp</code> at <code>[rbp]</code>, and locals at negative offsets. The stack grows <b>down</b>.</p>
               <p>Add locals, and switch on "calls another function". A function that makes calls must move <code>rsp</code> and keep it <b>16-byte aligned</b>.</p>`,
        note: ['The red zone', 'System V lets a <b>leaf</b> function (one that makes no calls) use 128 bytes below <code>rsp</code> without moving it. That is why gcc\'s <code>add</code> never touches <code>rsp</code>.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const n = st.loc, sub = st.call ? Math.ceil(n * 4 / 16) * 16 : 0, rows = [['[rbp+8]', 'return address', '#e0569b'], ['[rbp]', 'caller\'s rbp', '#4d8dff']];
            for (let i = 1; i <= n; i++) rows.push([`[rbp-${4 * i}]`, `local v${i} (int)`, '#f4a51c']);
            const pad = sub - n * 4; if (pad > 0) rows.push([`${pad} bytes`, 'padding to 16', 'var(--ink3)']);
            let s = `<text class="h" x="40" y="28">HIGH ADDRESSES ↑</text>`;
            rows.forEach(([o, t, c], i) => { const y = 42 + i * 36, h = 32;
              s += `<g class="${i >= 2 ? 'pop' : ''}"><rect class="bx" x="140" y="${y}" width="260" height="${h}" rx="6" style="stroke:${c};stroke-width:2;fill:color-mix(in srgb,${c} 16%,var(--panel))"/><text class="m" x="150" y="${y + 21}">${t}</text></g><text class="s end" x="130" y="${y + 21}">${o}</text>`; });
            const yb = 42 + 2 * 36 - 2, ye = 42 + rows.length * 36;
            s += `<path class="ed ac" d="M410 ${yb}h20" /><text class="m" x="436" y="${yb + 5}" style="fill:var(--accent)">← rbp</text>`;
            const rspY = st.call ? ye - 2 : yb;
            s += `<path class="ed hi" d="M410 ${rspY}h20"/><text class="m" x="436" y="${rspY + (st.call ? 5 : 20)}" style="fill:var(--on)">← rsp${st.call ? ` (rbp − ${sub})` : ' (unchanged)'}</text>`;
            if (!st.call && n) s += `<rect x="134" y="${yb + 4}" width="272" height="${n * 36}" rx="8" fill="none" stroke="var(--bad)" stroke-dasharray="6 4" stroke-width="2"/><text class="s" x="436" y="${yb + 44}" style="fill:var(--bad)">locals live in the red zone,</text><text class="s" x="436" y="${yb + 60}" style="fill:var(--bad)">below rsp</text>`;
            s += `<text class="h" x="40" y="${Math.max(ye, 200) + 30}">LOW ADDRESSES ↓ (the stack grows this way)</text>`;
            api.svg(SVG(680, Math.max(ye, 200) + 44, s)); api.refresh();
          };
          const ctl = () => `<span class="slider">locals <input type="range" min="0" max="6" value="${st.loc}" data-k><b>${st.loc}</b></span><button class="sbtn ${st.call ? 'pri' : ''}" data-a="c">${st.call ? '✓ calls another function' : 'leaf function'}</button>`;
          const wire = () => { const i = o.querySelector('[data-k]'); i.oninput = () => { st.loc = +i.value; i.nextElementSibling.textContent = st.loc; draw(); }; };
          const o = ov(api, ctl(), () => { st.call = !st.call; o.innerHTML = ctl(); wire(); draw(); if (st.call) api.toast('Non-leaf: <b>sub rsp</b> reserves the frame'); });
          wire(); draw();
        },
        code: st => { const n = st.loc, sub = Math.ceil(n * 4 / 16) * 16; return { title: st.call ? 'Prologue / epilogue (non-leaf)' : 'Prologue / epilogue (leaf)', lines: ['f:', '  push rbp', '  mov rbp, rsp', ...(st.call && sub ? [`  sub rsp, ${sub}  ; reserve frame`] : []), ...Array.from({ length: n }, (_, i) => `  mov DWORD PTR [rbp-${4 * (i + 1)}], ${i}`), st.call ? '  call g        ; rsp % 16 == 0' : '  ; ... no calls ...', st.call && sub ? '  leave         ; rsp = rbp; pop rbp' : '  pop rbp', '  ret'].map(asm), hl: st.call ? [3] : [1, 2] }; },
        panel: st => { const sub = st.call ? Math.ceil(st.loc * 4 / 16) * 16 : 0; return { title: 'Frame', rows: [{ k: 'Locals', v: st.loc + ' × 4 bytes' }, { k: 'rsp moved by', v: sub + ' bytes', hl: st.call }, { k: 'Return address at', v: '[rbp+8]' }, { k: 'Saved rbp at', v: '[rbp]' }], foot: 'At every <code>call</code>, rsp must be a multiple of 16. The pushed return address and saved rbp add 16 bytes, so the frame is rounded to 16 too.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'System V arguments', tag: 'Play',
        body: `<p>Caller and callee must agree on where things go. That agreement is the <b>calling convention</b>. On Linux, macOS and BSD (System V AMD64): the first six integer arguments go in <code>rdi, rsi, rdx, rcx, r8, r9</code>, the rest on the <b>stack</b>, and the result comes back in <code>rax</code>.</p>
               <p>Change the number of arguments and watch where each one lands.</p>`,
        note: ['Not universal', 'Windows x64 uses a different convention: <code>rcx, rdx, r8, r9</code> plus 32 bytes of "shadow space". Code built for one ABI can\'t call the other directly.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const R = ['rdi', 'rsi', 'rdx', 'rcx', 'r8', 'r9'], n = st.nargs;
            let s = `<text class="m" x="30" y="34">f(${Array.from({ length: n }, (_, i) => i + 1).join(', ')})</text><text class="h" x="30" y="70">REGISTERS</text>`;
            R.forEach((r, i) => { const x = 30 + i * 104, on = i < n;
              s += `<rect class="bx ${on ? 'ac' : ''}" x="${x}" y="80" width="94" height="64" rx="10"/><text class="s" x="${x + 10}" y="98">${r}</text>${on ? `<text class="mb pop" x="${x + 47}" y="130" style="font-size:22px;text-anchor:middle">${i + 1}</text>` : ''}`; });
            s += `<text class="h" x="30" y="184">STACK (lowest address first: pushed right to left)</text>`;
            const extra = Math.max(0, n - 6);
            for (let i = 0; i < 4; i++) { const y = 196 + i * 40, on = i < extra;
              s += `<rect class="bx ${on ? 'hi pop' : 'alt'}" x="30" y="${y}" width="300" height="34" rx="7"/><text class="m" x="44" y="${y + 22}">${on ? `arg ${7 + i}` : ''}</text><text class="s end" x="320" y="${y + 22}">${on ? `callee reads [rbp+${16 + 8 * i}]` : ''}</text>`; }
            s += `<rect class="bx" x="400" y="196" width="250" height="74" rx="10" style="stroke:var(--accent);stroke-width:2"/><text class="s" x="414" y="218">return value</text><text class="mb" x="414" y="252">rax / eax</text>`;
            s += `<text class="s" x="400" y="300">Arguments 7+ cost a memory write</text><text class="s" x="400" y="316">and a memory read each.</text>`;
            api.svg(SVG(680, 370, s)); api.refresh();
          };
          const o = ov(api, `<span class="slider">arguments <input type="range" min="1" max="10" value="${st.nargs}" data-k><b>${st.nargs}</b></span>`, () => {});
          const i = o.querySelector('[data-k]'); i.oninput = () => { const was = st.nargs; st.nargs = +i.value; i.nextElementSibling.textContent = st.nargs; draw(); if (was <= 6 && st.nargs > 6) api.toast('Out of argument registers: <b>stack</b> time'); };
          draw();
        },
        code: st => { const n = st.nargs, R = ['edi', 'esi', 'edx', 'ecx', 'r8d', 'r9d'], extra = Math.max(0, n - 6), pad = extra % 2 ? 8 : 0, L = ['g:', '  push rbp', '  mov rbp, rsp'];
          if (pad) L.push('  sub rsp, 8     ; keep 16-aligned'); for (let i = n; i > 6; i--) L.push(`  push ${i}`);
          for (let i = Math.min(n, 6); i >= 1; i--) L.push(`  mov ${R[i - 1]}, ${i}`); L.push('  call f'); if (extra) L.push(`  add rsp, ${extra * 8 + pad}   ; caller cleans up`); L.push(extra ? '  leave' : '  pop rbp', '  ret');
          return { title: `gcc -O0: calling f with ${n} args`, lines: L.map(asm), hl: L.map((l, k) => /call/.test(l) ? k : -1).filter(k => k >= 0) }; },
        panel: st => ({ title: st.nargs + ' argument' + (st.nargs > 1 ? 's' : ''), rows: [{ k: 'In registers', v: Math.min(6, st.nargs) }, { k: 'On the stack', v: Math.max(0, st.nargs - 6), hl: st.nargs > 6 }, { k: 'Who cleans the stack', v: 'the caller' }, { k: 'Result in', v: 'rax' }], foot: 'This matches real gcc output, including the <code>sub rsp, 8</code> for an odd number of stack arguments.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Caller- vs callee-saved', tag: 'Play',
        body: `<p>A call may <b>clobber</b> the <b>caller-saved</b> registers (<code>rax rcx rdx rsi rdi r8–r11</code>), so the caller must save anything it needs there. The <b>callee-saved</b> ones (<code>rbx rbp r12–r15</code>) survive: a function that uses them restores them before returning.</p>
               <p><code>x</code> must survive a call to <code>ext()</code>. Pick a home for it and run the call.</p>`,
        note: ['What gcc picks', 'For <code>int k(int x) { int y = x*3; int z = ext(x); return y+z; }</code> gcc -O2 keeps x in <code>ebx</code>: one push and one pop for the whole function.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const CALLER = ['rax', 'rcx', 'rdx', 'rsi', 'rdi', 'r8', 'r9', 'r10', 'r11'], CALLEE = ['rbx', 'rbp', 'r12', 'r13', 'r14', 'r15'];
          const draw = () => {
            const home = st.sv === 'ebx' ? 'rbx' : 'rcx', lost = st.clob && st.sv === 'nosave';
            let s = `<text class="h" x="30" y="28">CALLER-SAVED (ext may destroy these)</text><text class="h" x="30" y="168">CALLEE-SAVED (ext must preserve these)</text>`;
            const cell = (r, i, y, kind) => { const x = 30 + i * 70, isX = r === home, val = st.clob && kind === 'er' ? st.clob[i] : isX ? 'x = 7' : '';
              const bad = isX && lost; return `<rect class="bx ${bad ? 'bad' : isX ? 'ac' : st.clob && kind === 'er' ? 'hi' : ''} ${st.clob && kind === 'er' ? 'pop' : ''}" x="${x}" y="${y}" width="62" height="58" rx="8"/><text class="s" x="${x + 8}" y="${y + 17}">${r}</text><text class="m" x="${x + 8}" y="${y + 42}" style="font-size:11.5px">${esc(isX && st.clob && kind === 'er' && st.sv !== 'nosave' ? 'x = 7' : val)}</text>`; };
            CALLER.forEach((r, i) => s += cell(r, i, 40, 'er'));
            CALLEE.forEach((r, i) => s += cell(r, i, 180, 'ee'));
            const n = st.calls, cost = st.sv === 'ebx' ? 2 : st.sv === 'save' ? 2 * n : 0;
            s += `<text class="b" x="30" y="290">${st.clob ? (lost ? '✗ x was destroyed by the call' : '✓ x survived the call') : 'press Run the call'}</text>`;
            s += `<text class="t" x="30" y="330">save/restore instructions for ${n} call${n > 1 ? 's' : ''}:</text><rect class="bx alt" x="330" y="318" width="300" height="18" rx="5"/><rect class="bx ${st.sv === 'ebx' ? 'acc' : 'on'}" x="330" y="318" width="${Math.max(4, 300 * cost / 20)}" height="18" rx="5"/><text class="s" x="${336 + 300 * cost / 20}" y="331">${cost}</text>`;
            api.svg(SVG(680, 350, s)); api.refresh();
          };
          const top = () => [['nosave', 'x in ecx, no save'], ['save', 'x in ecx + save'], ['ebx', 'x in ebx']].map(([k, t]) => `<button class="sbtn ${st.sv === k ? 'pri' : ''}" data-a="${k}">${t}</button>`).join('');
          const ctl = () => `<button class="sbtn" data-a="run">▶ Run the call</button><span class="slider">calls <input type="range" min="1" max="10" value="${st.calls}" data-k><b>${st.calls}</b></span>`;
          const wire = () => { const i = o.querySelector('[data-k]'); i.oninput = () => { st.calls = +i.value; i.nextElementSibling.textContent = st.calls; draw(); }; };
          const o = ov(api, ctl(), a => {
            T.clear();
            if (a === 'run') { let k = 0; T.every(110, () => { st.clob = Array.from({ length: 9 }, () => '0x' + Math.floor(Math.random() * 0xffff).toString(16)); draw(); if (++k > 6) { T.clear(); api.toast(st.sv === 'nosave' ? 'Bug: <b>ecx</b> is caller-saved, so ext() overwrote x' : 'x survived: <b>' + (st.sv === 'ebx' ? 'rbx is callee-saved' : 'saved on the stack') + '</b>'); } }); return; }
                      });
          const o2 = ov2(api, top(), a => { T.clear(); st.sv = a; st.clob = null; o2.innerHTML = top(); draw(); });
          wire(); draw();
        },
        code: st => st.sv === 'ebx'
          ? { title: 'gcc -O2 (real output)', lines: ['k:', '  push rbx      ; save once', '  mov ebx, edi  ; x lives in ebx', '  call ext', '  mov edx, eax', '  lea eax, [rbx+rbx*2] ; x*3', '  pop rbx       ; restore', '  add eax, edx', '  ret'].map(asm), hl: [1, 6] }
          : st.sv === 'save' ? { title: 'Caller-saved, done right (hand-written)', lines: ['k:', '  mov ecx, edi', '  push rcx      ; save', '  call ext', '  pop rcx       ; restore', '  lea edx, [rcx+rcx*2]', '  add eax, edx', '  ret'].map(asm), hl: [2, 4] }
          : { title: 'Broken (hand-written)', lines: ['k:', '  mov ecx, edi  ; caller-saved!', '  call ext      ; may trash ecx', '  lea edx, [rcx+rcx*2] ; junk', '  add eax, edx', '  ret'].map(asm), hl: [2, 3] },
        panel: st => ({ title: 'Cost with ' + st.calls + ' call' + (st.calls > 1 ? 's' : ''), rows: [{ k: 'ecx + save around call', v: 2 * st.calls + ' instr', hl: st.sv === 'save' }, { k: 'ebx (callee-saved)', v: '2 instr', hl: st.sv === 'ebx' }, { k: 'ecx, no save', v: 'wrong answer' }], foot: 'Rule of thumb: values live across calls go in callee-saved registers; short-lived temporaries go in caller-saved ones.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Step through add(2, 3)', tag: 'Play',
        body: `<p>Here is the real gcc <code>-O0</code> code for <code>print(add(2, 3))</code>, run one instruction at a time. Watch <code>call</code> push the return address, the frame being built and torn down, and the answer come back in <code>eax</code>.</p>
               <p>Everything you've seen in this unit happens in these 21 instructions.</p>`,
        note: ['Look closely', '<code>a</code> and <code>b</code> are stored <b>below</b> rsp, in the red zone, because <code>add</code> is a leaf. After <code>ret</code> those bytes are garbage that nobody owns.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const S = st.cpu, rows = [0xe018, 0xe010, 0xe008, 0xe000], small = [0xdffc, 0xdff8];
            let s = `<text class="h" x="30" y="26">STACK</text><text class="h" x="420" y="26">REGISTERS</text>`;
            rows.forEach((a, i) => { const y = 36 + i * 44, m = S.mem[a], live = a >= S.rsp;
              s += `<rect class="bx ${m && live ? (S.ch.includes('rsp') && a === S.rsp ? 'hi pop' : 'ac') : 'alt'}" x="110" y="${y}" width="230" height="38" rx="6"/><text class="s end" x="100" y="${y + 24}">…${a.toString(16)}</text>`;
              if (m && live) s += `<text class="m" x="120" y="${y + 18}">${hx(m[0])}</text><text class="s" x="120" y="${y + 32}">${m[1]}</text>`; });
            small.forEach((a, i) => { const y = 36 + 4 * 44 + i * 30, m = S.mem[a];
              s += `<rect class="bx ${m ? (S.ch.includes('m' + a) ? 'hi pop' : 'bad') : 'alt'}" x="110" y="${y}" width="230" height="26" rx="5" ${m ? '' : 'stroke-dasharray="4 3"'}/><text class="s end" x="100" y="${y + 17}">…${a.toString(16)}</text>${m ? `<text class="m" x="120" y="${y + 18}" style="font-size:12px">${m[0]}  ${m[1]}</text>` : ''}`; });
            const yOf = a => a >= 0xe000 ? 36 + (0xe018 - a) / 8 * 44 + 19 : 36 + 4 * 44 + (0xdffc - a) / 4 * 30 + 13;
            s += `<path class="ed hi" d="M346 ${yOf(S.rsp)}h18"/><text class="mb" x="368" y="${yOf(S.rsp) + 5}" style="fill:var(--on)">rsp</text>`;
            if (S.rbp >= 0xdff0 && S.rbp <= 0xe018) s += `<path class="ed ac" d="M346 ${yOf(S.rbp) + 10}h18"/><text class="mb" x="${S.rbp === S.rsp ? 368 : 368}" y="${yOf(S.rbp) + (S.rbp === S.rsp ? 24 : 15)}" style="fill:var(--accent)">rbp</text>`;
            s += `<text class="s" x="110" y="${36 + 4 * 44 + 76}">red zone (below rsp)</text>`;
            [['rip', S.pc < LST.length ? '0x' + LST[S.pc][1] : 'done'], ['rsp', hx(S.rsp)], ['rbp', hx(S.rbp)], ['rdi', hx(S.rdi)], ['rsi', hx(S.rsi)], ['rax', hx(S.rax)], ['rdx', hx(S.rdx)]].forEach(([r, v], i) => {
              const y = 36 + i * 38, ch = S.ch.includes(r);
              s += `<rect class="bx ${ch ? 'hi pop' : ''}" x="420" y="${y}" width="230" height="32" rx="6"/><text class="s" x="432" y="${y + 21}">${r}</text><text class="m end" x="640" y="${y + 21}">${v}</text>`; });
            s += `<rect class="bx ink" x="420" y="312" width="230" height="44" rx="8"/><text class="s" x="432" y="328" style="fill:var(--ink3)">terminal</text><text class="mb" x="432" y="348" style="fill:var(--panel)">${S.out ? '$ ./a.out  →  ' + S.out : '$ ./a.out'}</text>`;
            api.svg(SVG(680, 370, s)); api.refresh();
          };
          const step = () => { cpuStep(st.cpu); draw(); const S = st.cpu; if (S.pc === 18 && S.out && !S.told) { S.told = 1; api.toast('printf prints <b>5</b>'); } if (S.done) { T.clear(); api.toast('main returned 0: <b>done</b>'); } };
          ov(api, `<button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="run">▶ Run</button><button class="sbtn" data-a="rs">Reset</button>`, a => {
            T.clear(); if (a === 's') step(); if (a === 'run') { if (st.cpu.done) st.cpu = S0(); T.every(550, step); } if (a === 'rs') { st.cpu = S0(); draw(); } });
          draw();
        },
        code: st => { const S = st.cpu, cur = S.pc, L = [], map = []; let fn = '';
          [...LST.map((x, i) => [x, i])].sort((p, q) => (p[0][0] === 'add') - (q[0][0] === 'add') || parseInt(p[0][1], 16) - parseInt(q[0][1], 16)).forEach(([[f, ad, ins], i]) => { if (f !== fn) { L.push(asm(`${f === 'add' ? '' : ''}${f}:`)); map.push(-1); fn = f; } L.push(`<span class="c">${ad}</span>  ` + asm(ins)); map.push(i); });
          return { title: 'objdump -d -M intel ./a.out (gcc -O0)', lines: L, hl: [map.indexOf(cur)] }; },
        panel: st => { const S = st.cpu; return { title: S.done ? 'Finished' : 'Next: ' + LST[S.pc][2].replace(/;.*/, ''), rows: [{ k: 'Function', v: S.done ? '–' : LST[S.pc][0] }, { k: 'rsp', v: hx(S.rsp) }, { k: 'eax', v: hx(S.rax), hl: S.ch.includes('rax') }, { k: 'Printed', v: S.out || '–' }], foot: 'Real addresses from <code>objdump</code> of a non-PIE build. Stack addresses are illustrative.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Object file → executable', tag: 'Deep dive',
        body: `<p>The assembler turns <code>.s</code> into an <b>object file</b>: an <b>ELF</b> file whose machine code sits in sections such as <code>.text</code>. But <code>call add</code> doesn't know the final address yet, so it is left as <code>e8 00 00 00 00</code> plus a <b>relocation</b>. The <b>linker</b> fills in the hole.</p>
               <p>Walk through the pipeline, then press Link.</p>`,
        note: ['The arithmetic', 'A call stores a distance relative to the next instruction: <code>0x401136 − 0x40115d = −0x27</code>, which is <code>d9 ff ff ff</code> in little-endian two\'s complement.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const ST = ['main.mini', 'main.s', 'main.o', 'a.out'], TOOLS = ['compile', 'as', 'ld'];
            let s = '';
            ST.forEach((f, i) => { const x = 30 + i * 166, on = i <= st.stage;
              s += `<g data-id="${i}"><rect class="bx ${i === st.stage ? 'hi' : on ? 'ac' : ''}" x="${x}" y="24" width="120" height="44" rx="10"/><text class="mb mid" x="${x + 60}" y="51">${f}</text></g>`;
              if (i < 3) s += `<path class="ed ${i < st.stage ? 'ac' : ''}" d="M${x + 124} 46H${x + 160}" marker-end="url(#${i < st.stage ? 'bkAa' : 'bkA'})"/><text class="s mid" x="${x + 143}" y="16">${TOOLS[i]}</text>`; });
            if (st.stage >= 2) {
              s += `<text class="h" x="30" y="104">ELF SECTIONS IN main.o</text>`;
              SECT.forEach(([n, sz, d, c], i) => { const y = 114 + i * 30, w = 54 + sz * 0.6;
                s += `<rect x="30" y="${y}" width="${w}" height="24" rx="5" fill="${c}" opacity=".85" class="pop"/><text class="m" x="38" y="${y + 17}" style="fill:#fff;font-size:12px">${n}</text><text class="s" x="${w + 40}" y="${y + 17}">${sz} B · ${esc(d)}</text>`; });
              const by = 330, bytes = st.linked ? ['e8', 'd9', 'ff', 'ff', 'ff'] : ['e8', '00', '00', '00', '00'];
              s += `<text class="h" x="380" y="104">THE call add INSTRUCTION</text>`;
              bytes.forEach((b, i) => s += `<rect class="bx ${i === 0 ? 'ac' : st.linked ? 'on pop' : 'bad'}" x="${380 + i * 54}" y="118" width="48" height="44" rx="7" style="animation-delay:${i * 0.08}s"/><text class="mb mid" x="${404 + i * 54}" y="146">${b}</text>`);
              s += `<text class="s" x="380" y="184">${st.linked ? 'patched: call 0x401136 &lt;add&gt;' : 'hole + relocation R_X86_64_PLT32 add−4'}</text>`;
              s += `<text class="s" x="380" y="214">e8 = call rel32 (opcode)</text><text class="s" x="380" y="232">${st.linked ? 'd9 ff ff ff = −0x27 (little-endian)' : '00 00 00 00 = "fill me in, linker"'}</text>`;
              s += `<text class="s" x="30" y="${by + 6}">${st.stage === 3 ? (st.linked ? 'a.out is ready: ./a.out prints 5' : 'press Link to resolve the relocations') : 'main.o: relocatable, not yet runnable'}</text>`;
            } else s += `<text class="s" x="30" y="120">${st.stage === 0 ? 'Mini source: fn add(a: int, b: int): int { return a + b; }  ·  print(add(2, 3));' : 'main.s: text assembly, as in the previous steps (see the code panel)'}</text>`;
            api.svg(SVG(680, 350, s)); api.refresh();
          };
          const o = ov(api, `<button class="sbtn" data-a="prev">← Back a stage</button><button class="sbtn pri" data-a="next">Next stage →</button><button class="sbtn" data-a="link">🔗 Link</button>`, a => {
            if (a === 'next') st.stage = Math.min(3, st.stage + 1); if (a === 'prev') { st.stage = Math.max(0, st.stage - 1); st.linked = false; }
            if (a === 'link') { st.stage = 3; st.linked = true; api.toast('Relocations resolved: <b>call 401136 &lt;add&gt;</b>'); }
            if (st.stage < 3) st.linked = false; draw(); });
          onId(api, i => { st.stage = +i; if (st.stage < 3) st.linked = false; draw(); });
          draw();
        },
        code: st => {
          if (st.stage === 0) return { title: 'main.mini', lines: ['fn add(a: int, b: int): int {', '  return a + b;', '}', '', 'fn main() {', '  print(add(2, 3));', '}'].map(src) };
          if (st.stage === 1) return { title: 'main.s (gcc -O0 -S -masm=intel)', lines: ['main:', '  push rbp', '  mov rbp, rsp', '  mov esi, 3', '  mov edi, 2', '  call add', '  mov esi, eax', '  mov edi, OFFSET FLAT:.LC0', '  mov eax, 0', '  call printf', '  ...'].map(asm), hl: [5] };
          const L = st.stage === 3 && st.linked ? EXE : OBJ;
          return { title: st.stage === 3 && st.linked ? 'objdump -d -M intel a.out' : 'objdump -d -r -M intel main.o', lines: L.map(([l]) => `<span style="font-size:11.5px">${esc(l)}</span>`), hl: L.map((x, i) => x[1] ? i : -1).filter(i => i >= 0) };
        },
        panel: st => ({ title: ['Source', 'Assembly', 'Object file', st.linked ? 'Executable' : 'Linking…'][st.stage], rows: [{ k: 'Tool', v: ['your editor', 'gcc -S', 'as (gcc -c)', 'ld (gcc)'][st.stage] }, { k: 'Format', v: ['text', 'text', 'ELF relocatable', 'ELF executable'][st.stage] }, { k: 'call add bytes', v: st.stage >= 2 ? (st.linked ? 'e8 d9 ff ff ff' : 'e8 00 00 00 00') : '–', hl: st.stage >= 2 }], foot: 'Real bytes and section sizes from gcc + <code>readelf -S</code> on Linux. printf is reached via the PLT and resolved by the dynamic linker at run time.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Code generation wraps the body in a prologue and epilogue, follows the calling convention for arguments, return values and saved registers, then hands the result to the assembler and linker. Last stop: what runs <b>alongside</b> your code. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Under System V, the third integer argument arrives in…', o: ['rcx', 'rdx', 'r8', 'on the stack'], a: 1, why: 'The order is rdi, rsi, rdx, rcx, r8, r9.' },
          { q: 'A value must survive a function call. The cheapest home is usually…', o: ['a caller-saved register like rcx', 'a callee-saved register like rbx', 'rsp', 'rax'], a: 1, why: 'The callee guarantees rbx is preserved, so the caller saves nothing per call.' },
          { q: 'Why is <code>call add</code> encoded as <code>e8 00 00 00 00</code> in the .o file?', o: ['add is empty', 'The address is unknown until linking; a relocation marks the hole', 'It is a NOP', 'The assembler had a bug'], a: 1, why: 'The linker fills in the relative offset once all sections have final addresses.' },
        ],
        scene(api) { const L = compile('a + b'); let y = 30, s = ''; L.forEach(([l, g]) => { s += `<rect x="150" y="${y}" width="380" height="30" rx="6" fill="${GRP[g][1]}" opacity=".25"/><text class="m" x="166" y="${y + 20}">${esc(l)}</text><text class="s end" x="520" y="${y + 20}">${GRP[g][0]}</text>`; y += 36; }); api.svg(SVG(680, y + 20, s)); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Prologue / epilogue', sub: 'push rbp … ret', v: 'frame' }, { k: 'Stack frame', sub: 'grows down, 16-aligned', v: '[rbp-4]' }, { k: 'Arguments', sub: 'System V', v: 'rdi rsi rdx…' }, { k: 'Saved registers', sub: 'caller vs callee', v: 'rbx survives' }, { k: 'Linking', sub: 'relocations', v: '.o → a.out' }], foot: 'Next up: <b>runtimes, GC and JITs</b>.' }),
      },
    ],
  });
})();
