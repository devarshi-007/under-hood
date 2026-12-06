// Lesson · Control Flow & the Call Stack
(() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .lkc-t{fill:var(--ink);font:700 13px var(--mono)} svg .lkc-s{fill:var(--ink2);font:700 11px var(--sans);letter-spacing:.1em;text-transform:uppercase}
    svg .lkc-m{fill:var(--ink2);font:600 12px var(--sans)} svg .lkc-big{fill:var(--ink);font:800 16px var(--mono)}
    svg .lkc-row{fill:var(--panel);stroke:var(--ink3);stroke-width:1.4} svg .lkc-row.on{fill:var(--on);stroke:var(--on)} svg .lkc-row.done{opacity:.6}
    svg .lkc-row.on+text{fill:#2a1d00}
    svg .lkc-fr{fill:var(--panel);stroke:var(--ink);stroke-width:2} svg .lkc-fr.new{fill:var(--accent-soft);stroke:var(--accent);stroke-width:3} svg .lkc-fr.bad{fill:color-mix(in srgb,var(--bad) 14%,var(--panel));stroke:var(--bad);stroke-width:3}
    svg .lkc-fr.ok{fill:var(--on-soft);stroke:var(--on);stroke-width:3} svg .lkc-fr.dim{opacity:.45;stroke-dasharray:5 4} svg .lkc-fr.base{fill:var(--panel2);stroke:var(--ink3)}
    svg .lkc-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5}
    svg .lkc-jmp{fill:none;stroke:var(--accent);stroke-width:2.4} svg .lkc-jmp.take{stroke:var(--on);stroke-width:3.4}
    svg .lkc-bar{fill:var(--accent)} svg .lkc-bar.bad{fill:var(--bad)} svg .lkc-axis{stroke:var(--ink3);stroke-width:1.2}
    svg .lkc-ok{fill:var(--accent);font:800 13px var(--mono)} svg .lkc-no{fill:var(--bad);font:800 13px var(--mono)}
    svg .lkc-cell{fill:var(--panel);stroke:var(--ink3);stroke-width:1.3} svg .lkc-cell.ret{fill:var(--accent-soft);stroke:var(--accent)} svg .lkc-cell.sv{fill:var(--on-soft);stroke:var(--on)} svg .lkc-cell.loc{fill:var(--panel2)} svg .lkc-cell.ph{stroke-dasharray:4 3;opacity:.6}
    .lkc-pg{width:min(96%,860px);max-height:100%;overflow:auto;padding:10px 4px 74px;margin:auto}
    .lkc-res{border:1.5px solid var(--line);background:var(--panel);border-radius:12px;padding:10px 14px;margin-bottom:10px}
    .lkc-res h5{margin:0 0 4px;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
    .lkc-res .v{font:800 17px var(--mono);word-break:break-all} .lkc-res.good{border-color:var(--accent);background:var(--accent-soft)} .lkc-res.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 10%,var(--panel))} .lkc-res .m{font-size:12.5px;color:var(--ink2);margin-top:3px}`;
  document.head.appendChild(css);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs><marker id="lkcA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--accent)"/></marker><marker id="lkcB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
  const fmt = n => n.toLocaleString('en-US');

  // ---------- 1. jumps ----------
  function prog1(kind, p) {
    if (kind === 'loop') return [
      { t: `SET  i, 0`, f: s => { s.v.i = 0; } },
      { t: `JGE  i, ${p}  → 5`, j: 5, f: s => s.v.i >= p },
      { t: `PRINT i`, f: s => { s.out.push(String(s.v.i)); } },
      { t: `ADD  i, 1`, f: s => { s.v.i++; } },
      { t: `JMP  → 1`, j: 1, f: () => true },
      { t: `HALT`, h: 1 }];
    return [
      { t: `SET  x, ${p}`, f: s => { s.v.x = p; } },
      { t: `JLE  x, 3  → 4`, j: 4, f: s => s.v.x <= 3 },
      { t: `PRINT "big"`, f: s => { s.out.push('big'); } },
      { t: `JMP  → 5`, j: 5, f: () => true },
      { t: `PRINT "small"`, f: s => { s.out.push('small'); } },
      { t: `HALT`, h: 1 }];
  }
  const s1 = (kind, p) => ({ kind, p, pc: 0, v: {}, out: [], steps: 0, done: false, taken: null });
  function s1Step(s) {
    const ins = prog1(s.kind, s.p)[s.pc]; if (s.done) return;
    s.steps++; s.taken = null;
    if (ins.h) { s.done = true; return; }
    const r = ins.f(s);
    if (ins.j != null && r) { s.taken = s.pc; s.pc = ins.j; } else s.pc++;
  }
  function jumpSVG(s) {
    const P = prog1(s.kind, s.p); let o = `<text class="lkc-s" x="24" y="24">machine instructions · one at a time · pc = ${s.pc}</text>`;
    P.forEach((ins, i) => {
      const y = 44 + i * 44, on = i === s.pc && !s.done;
      o += `<rect class="lkc-row ${on ? 'on' : ''} ${i < s.pc && !on ? 'done' : ''}" x="100" y="${y}" width="320" height="34" rx="8"/><text class="lkc-t" x="116" y="${y + 21}">${esc(ins.t)}</text><text class="lkc-m" x="410" y="${y + 21}" text-anchor="end">${i}</text>`;
      if (on) o += `<text class="lkc-big" x="440" y="${y + 23}" style="fill:var(--on)">◀ pc</text>`;
      if (ins.j != null) { const yt = 44 + ins.j * 44 + 17, ys = y + 17, take = s.taken === i, bulge = 40 + Math.abs(ins.j - i) * 4;
        o += `<path class="lkc-jmp ${take ? 'take' : ''}" d="M98 ${ys} C${98 - bulge} ${ys} ${98 - bulge} ${yt} 98 ${yt}" marker-end="url(#${take ? 'lkcB' : 'lkcA'})" ${take ? '' : 'stroke-dasharray="5 4"'}/>`; }
    });
    o += `<rect class="lkc-card" x="500" y="44" width="180" height="108" rx="12"/><text class="lkc-s" x="514" y="66">variables</text>`;
    Object.entries(s.v).forEach(([k, v], i) => o += `<text class="lkc-big" x="514" y="${96 + i * 26}">${k} = ${v}</text>`);
    o += `<rect class="lkc-card" x="500" y="168" width="180" height="${Math.max(70, 52 + s.out.length * 24)}" rx="12"/><text class="lkc-s" x="514" y="190">output</text>`;
    s.out.forEach((v, i) => o += `<text class="lkc-big" x="514" y="${218 + i * 24}" style="fill:var(--accent)">${esc(v)}</text>`);
    if (s.done) o += `<text class="lkc-big" x="24" y="${44 + P.length * 44 + 10}" style="fill:var(--accent)">halted after ${s.steps} instructions</text>`;
    return SVG(700, 340, o);
  }
  const HL1 = { loop: [[0], [1], [2], [3], [1], [1]], if: [[0], [1], [2], [2], [4], [4]] };

  // ---------- 2. the call stack (real traces) ----------
  function trace(fn, n) {
    const ev = []; let calls = 0, maxD = 0;
    const run = (m, d) => { calls++; maxD = Math.max(maxD, d); ev.push({ t: 'call', n: m, d });
      let v, base = false;
      if (fn === 'fact') { if (m <= 1) { v = 1; base = true; } else v = m * run(m - 1, d + 1); }
      else { if (m < 2) { v = m; base = true; } else { const a = run(m - 1, d + 1); const b = run(m - 2, d + 1); v = a + b; } }
      ev.push({ t: 'ret', n: m, v, base }); return v; };
    const res = run(n, 1); return { ev, res, calls, maxD };
  }
  function framesAt(fn, tr, k) {
    const st = []; let last = null;
    for (let i = 0; i < k; i++) { const e = tr.ev[i]; last = e;
      if (e.t === 'call') st.push({ n: e.n, parts: [] });
      else { st.pop(); if (st.length) st[st.length - 1].parts.push(e.v); } }
    return { st, last };
  }
  function stackSVG(s) {
    const tr = trace(s.fn, s.n), F = framesAt(s.fn, tr, s.k), st = F.st, last = F.last;
    let o = `<text class="lkc-s" x="24" y="22">call stack · grows upward · most recent call on top</text>`;
    const fh = 46, x = 160, w = 410, base = 372;
    o += `<rect class="lkc-fr base" x="${x}" y="${base - 40}" width="${w}" height="40" rx="8"/><text class="lkc-t" x="${x + 14}" y="${base - 15}">main  ·  return address → the OS</text>`;
    st.forEach((f, i) => {
      const y = base - 40 - (i + 1) * (fh + 4), top = i === st.length - 1;
      const cls = top ? (last && last.t === 'call' ? 'new' : 'ok') : '';
      let wait;
      if (s.fn === 'fact') wait = f.parts.length ? `${f.n} * ${f.parts[0]} = ${f.n * f.parts[0]}` : f.n <= 1 ? 'base case: return 1' : `waiting: ${f.n} * fact(${f.n - 1})`;
      else wait = f.n < 2 ? `base case: return ${f.n}` : f.parts.length === 0 ? `waiting: fib(${f.n - 1}) + fib(${f.n - 2})` : f.parts.length === 1 ? `fib(${f.n - 1}) = ${f.parts[0]}, waiting: fib(${f.n - 2})` : `${f.parts[0]} + ${f.parts[1]} = ${f.parts[0] + f.parts[1]}`;
      o += `<g><rect class="lkc-fr ${cls}" x="${x}" y="${y}" width="${w}" height="${fh}" rx="8"/><text class="lkc-big" x="${x + 14}" y="${y + 19}">${s.fn}(n=${f.n})</text><text class="lkc-m" x="${x + 14}" y="${y + 36}">locals: n=${f.n}   ·   ${wait}</text><text class="lkc-m" x="${x + w - 12}" y="${y + 19}" text-anchor="end">return address → ${i === 0 ? 'main' : s.fn + ', after the call'}</text></g>`;
    });
    if (last) o += `<text class="lkc-big" x="24" y="60" style="fill:${last.t === 'ret' ? 'var(--accent)' : 'var(--ink)'}">${last.t === 'call' ? 'call' : 'return ' + last.v}</text>`;
    o += `<text class="lkc-m" x="24" y="80">depth ${st.length + 1}</text><text class="lkc-m" x="24" y="96">(with main)</text>`;
    return SVG(700, 390, o);
  }
  const FN2 = { fact: ['def fact(n):', '    if n <= 1:', '        return 1', '    return n * fact(n - 1)'], fib: ['def fib(n):', '    if n < 2:', '        return n', '    return fib(n - 1) + fib(n - 2)'] };

  // ---------- 3. stack overflow ----------
  const LIM = [
    { n: 'Python (CPython)', lim: 1000, tx: 'default recursion limit; a simple function reached 998 levels', err: 'RecursionError: maximum recursion depth exceeded' },
    { n: 'JavaScript (Node)', lim: 10441, tx: 'measured: ~10,400 for a 2-argument function', err: 'RangeError: Maximum call stack size exceeded' },
    { n: 'Java (HotSpot)', lim: 20504, tx: 'measured once: ~20,500 with the default -Xss; varies by run', err: 'java.lang.StackOverflowError' },
    { n: 'C (gcc -O0)', lim: 87286, tx: 'measured: ~87,000 small frames in an 8 MB stack', err: 'Segmentation fault (the OS kills the process)' },
    { n: 'Go', lim: 1e7, tx: 'illustrative: stacks grow up to 1 GB, so millions of frames', err: 'fatal error: stack overflow (goroutine stack exceeds 1000000000-byte limit)' },
  ];
  const depthOf = v => Math.round(Math.pow(10, v / 10));
  function overSVG(s) {
    const d = depthOf(s.dv), x0 = 230, W = 420, lg = x => x0 + (Math.log10(Math.max(1, x)) / 7) * W; let o = `<text class="lkc-s" x="24" y="22">how deep can a function call itself? (log scale)</text>`;
    [1, 2, 3, 4, 5, 6, 7].forEach(p => o += `<line class="lkc-axis" x1="${lg(10 ** p)}" y1="44" x2="${lg(10 ** p)}" y2="${50 + LIM.length * 46}" stroke-dasharray="2 4"/><text class="lkc-m" x="${lg(10 ** p)}" y="${64 + LIM.length * 46}" text-anchor="middle">${p === 1 ? '10' : '10^' + p}</text>`);
    LIM.forEach((L, i) => {
      const y = 52 + i * 46, over = s.loop ? false : d > L.lim, shown = s.loop ? 1 : Math.min(d, L.lim);
      o += `<text class="lkc-t" x="24" y="${y + 20}">${L.n}</text><rect class="lkc-bar ${over ? 'bad' : ''}" x="${x0}" y="${y + 6}" width="${Math.max(3, lg(shown) - x0)}" height="22" rx="5"/>`;
      if (!s.loop) o += `<path d="M${lg(L.lim)} ${y + 2} v30" stroke="var(--ink)" stroke-width="3"/><text class="lkc-m" x="${lg(L.lim) + (L.lim > 5e6 ? -5 : 5)}" y="${y + 38}" text-anchor="${L.lim > 5e6 ? 'end' : 'start'}" style="font-size:10px">limit ~${fmt(L.lim)}</text>`;
      o += `<text class="${over ? 'lkc-no' : 'lkc-ok'}" x="${x0 + W + 14}" y="${y + 22}" style="font-size:12px">${s.loop ? 'ok · 1 frame' : over ? 'OVERFLOW' : 'ok'}</text>`;
    });
    return SVG(780, 330, o);
  }

  // ---------- 4. tail calls ----------
  function tailFrames(n, t, tco) {   // t = number of calls made so far (1..n+1), n+2 = returned
    const k = Math.min(t, n + 1), fr = [];
    if (tco) { const m = n - (k - 1); fr.push({ n: m, acc: n * (n + 1) / 2 - m * (m + 1) / 2 }); }
    else for (let i = 0; i < k; i++) { const m = n - i; fr.push({ n: m, acc: n * (n + 1) / 2 - m * (m + 1) / 2 }); }
    return fr;
  }
  function tailSVG(s) {
    const n = s.tn, t = s.tt, res = n * (n + 1) / 2; let o = '';
    [false, true].forEach(tco => {
      const x = tco ? 380 : 40, w = 290, fh = 30, base = 292, fr = t === 0 ? [] : tailFrames(n, t, tco);
      o += `<text class="lkc-s" x="${x}" y="24">${tco ? 'with tail-call optimisation' : 'without (Python, Java, ...)'}</text><rect class="lkc-card" x="${x}" y="34" width="${w}" height="${base - 24}" rx="12"/>`;
      fr.forEach((f, i) => { const y = base - (i + 1) * (fh + 3), top = i === fr.length - 1;
        o += `<rect class="lkc-fr ${t > n + 1 ? 'dim' : top ? 'new' : ''}" x="${x + 10}" y="${y}" width="${w - 20}" height="${fh}" rx="6"/><text class="lkc-t" x="${x + 22}" y="${y + 19}" style="font-size:12px">sum_to(n=${f.n}, acc=${f.acc})</text>`; });
      if (tco && fr.length) o += `<text class="lkc-m" x="${x + 14}" y="52">call becomes a jump: same frame</text>`;
      if (!tco && fr.length) o += `<text class="lkc-m" x="${x + 14}" y="52">${fr.length} frames, all just waiting</text>`;
      if (t > n + 1) o += `<text class="lkc-big" x="${x + 14}" y="${base + 22}" style="fill:var(--accent)">returns ${res}</text>`;
      o += `<text class="lkc-m" x="${x + w - 12}" y="${base + 22}" text-anchor="end">peak frames: ${tco ? 1 : Math.min(t, n + 1)}</text>`;
    });
    return SVG(700, 330, o);
  }
  const GCC = {
    O1: ['sum_to:', '    mov  rax, rsi', '    test rdi, rdi', '    jne  .L7', '    ret', '.L7:', '    sub  rsp, 8', '    lea  rsi, [rdi+rsi]', '    sub  rdi, 1', '    call sum_to        ' + '; a real call: a new frame', '    add  rsp, 8', '    ret'],
    O2: ['sum_to:', '    mov  rax, rsi', '    test rdi, rdi', '    je   .L5', '    test dil, 1', '    je   .L2', '    add  rax, rdi', '    sub  rdi, 1', '    je   .L17', '.L2:', '    lea  rax, -1[rax+rdi*2]', '    sub  rdi, 2', '    jne  .L2           ' + '; a loop: no call at all', '.L5:', '    ret', '.L17:', '    ret'],
  };

  // ---------- 5. exceptions unwind ----------
  const EXF = ['<module>', 'main', 'load', 'parse', 'read_int'];
  const EXT = ['Traceback (most recent call last):', '  File "app.py", line 13, in <module>', '    main()', '  File "app.py", line 11, in main', '    return load(["7", "x"])', '  File "app.py", line 8, in load', '    return [parse(x) for x in lines]', '  File "app.py", line 5, in parse', '    return read_int(line)', '  File "app.py", line 2, in read_int', '    return int(text)', "ValueError: invalid literal for int() with base 10: 'x'"];
  function exSim(handler, u) {   // u = frames already unwound (0..5)
    let caught = -1; for (let i = EXF.length - 1; i >= 0; i--) if (handler.includes(i)) { caught = i; break; }
    const stop = caught >= 0 ? EXF.length - 1 - caught : EXF.length;   // frames popped before the handler runs
    return { caught, stop, state: u === 0 ? 'raise' : u < stop ? 'unwinding' : caught >= 0 ? 'caught' : 'crash' };
  }
  function exSVG(s) {
    const E = exSim(s.hand, s.u); let o = `<text class="lkc-s" x="24" y="22">click a frame to wrap its call in try/except · then raise</text>`;
    const fh = 50, x = 120, w = 320, base = 322;
    EXF.forEach((name, i) => {
      const gone = EXF.length - 1 - i < Math.min(s.u, E.stop), y = base - (i + 1) * (fh + 6);
      const isH = s.hand.includes(i), catcher = E.state === 'caught' && i === E.caught, raiser = i === EXF.length - 1 && s.u === 0;
      o += `<g data-id="f${i}" style="cursor:pointer"><rect class="lkc-fr ${gone ? 'dim' : catcher ? 'ok' : raiser ? 'bad' : ''}" x="${x}" y="${y}" width="${w}" height="${fh}" rx="8"/><text class="lkc-big" x="${x + 14}" y="${y + 22}">${esc(name)}${i ? '()' : ''}</text>`;
      o += `<text class="lkc-m" x="${x + 14}" y="${y + 40}">${gone ? 'unwound: frame destroyed' : raiser ? 'raises ValueError here' : catcher ? 'except ValueError: runs now' : i === 0 ? 'top-level code' : ''}</text>`;
      o += `<text class="lkc-m" x="${x + w - 12}" y="${y + 22}" text-anchor="end" style="fill:${isH ? 'var(--accent)' : 'var(--ink3)'};font-weight:800">${isH ? 'try / except ✓' : 'no handler'}</text></g>`;
    });
    const msg = E.state === 'raise' ? 'press Unwind to propagate the exception' : E.state === 'unwinding' ? `unwinding... ${Math.min(s.u, E.stop)} frame(s) popped` : E.state === 'caught' ? `caught in ${EXF[E.caught]}(): the program goes on` : 'no handler anywhere: the program crashes';
    o += `<text class="lkc-big" x="470" y="70" style="fill:${E.state === 'crash' ? 'var(--bad)' : E.state === 'caught' ? 'var(--accent)' : 'var(--ink)'}">${msg.split(':')[0]}</text>`;
    if (msg.includes(':')) o += `<text class="lkc-m" x="470" y="90">${msg.split(':').slice(1).join(':').trim()}</text>`;
    return SVG(700, 340, o);
  }

  // ---------- 6. machine-code call (a tiny x86-64 simulator over the real gcc output) ----------
  const ASM = ['fact:', '    push rbp', '    mov  rbp, rsp', '    sub  rsp, 16', '    mov  DWORD PTR -4[rbp], edi', '    cmp  DWORD PTR -4[rbp], 1', '    jg   .L2', '    mov  eax, 1', '    jmp  .L3', '.L2:', '    mov  eax, DWORD PTR -4[rbp]', '    sub  eax, 1', '    mov  edi, eax', '    call fact', '    imul eax, DWORD PTR -4[rbp]', '.L3:', '    leave', '    ret'];
  const LBL = { 'fact:': 0, '.L2:': 9, '.L3:': 15 };
  function asmTrace(arg) {
    const T = [], mem = {}, BASE = 0x7ffc1040, norm = () => { while (ASM[pc].trim().endsWith(':')) pc++; };
    const R = { rsp: BASE, rbp: BASE, eax: 0, edi: arg, gt: 0 }; let pc = 0;
    const snap = (note, p = pc) => T.push({ pc: p, note, rsp: R.rsp, rbp: R.rbp, eax: R.eax, edi: R.edi, mem: JSON.parse(JSON.stringify(mem)) });
    const push = (v, k, extra = {}) => { R.rsp -= 8; mem[R.rsp] = { v, k, ...extra }; };
    const pop = () => { const c = mem[R.rsp]; delete mem[R.rsp]; R.rsp += 8; return c; };
    const nOf = () => mem[R.rbp - 8].n;
    snap('main is about to call fact(' + arg + '): the argument is already in edi', -1);
    push('return address → main', 'ret'); snap('call: push the return address, jump to fact', 0);
    for (let guard = 0; guard < 200; guard++) {
      norm(); const ln = ASM[pc].trim().replace(/\s+/g, ' ');
      let note = '';
      if (ln === 'push rbp') { push("caller's saved rbp", 'sv', { val: R.rbp }); note = "save the caller's frame pointer"; pc++; }
      else if (ln === 'mov rbp, rsp') { R.rbp = R.rsp; note = 'rbp now marks the base of this frame'; pc++; }
      else if (ln === 'sub rsp, 16') { for (let i = 0; i < 2; i++) { R.rsp -= 8; mem[R.rsp] = { v: '(locals, not set yet)', k: 'loc' }; } note = 'reserve 16 bytes for locals'; pc++; }
      else if (ln === 'mov DWORD PTR -4[rbp], edi') { mem[R.rbp - 8] = { v: 'local n = ' + R.edi, k: 'loc', n: R.edi }; note = 'store the argument n in the frame'; pc++; }
      else if (ln === 'cmp DWORD PTR -4[rbp], 1') { R.gt = nOf() > 1 ? 1 : 0; note = 'compare n with 1 (sets the flags)'; pc++; }
      else if (ln === 'jg .L2') { note = R.gt ? 'n > 1: jump to the recursive case' : 'n <= 1: fall through to the base case'; pc = R.gt ? 9 : pc + 1; }
      else if (ln === 'mov eax, 1') { R.eax = 1; note = 'base case: the return value goes in eax'; pc++; }
      else if (ln === 'jmp .L3') { note = 'jump to the epilogue'; pc = 15; }
      else if (ln === 'mov eax, DWORD PTR -4[rbp]') { R.eax = nOf(); note = 'load n'; pc++; }
      else if (ln === 'sub eax, 1') { R.eax -= 1; note = 'compute n - 1'; pc++; }
      else if (ln === 'mov edi, eax') { R.edi = R.eax; note = 'the first argument register edi = n - 1'; pc++; }
      else if (ln === 'call fact') { push('return address → fact', 'ret'); note = 'call: push the return address, jump to fact'; pc = 0; }
      else if (ln === 'imul eax, DWORD PTR -4[rbp]') { R.eax = R.eax * nOf(); note = 'eax = fact(n-1) * n'; pc++; }
      else if (ln === 'leave') { R.rsp = R.rbp; Object.keys(mem).forEach(x => { if (+x < R.rsp) delete mem[x]; }); const c = pop(); R.rbp = c.val; note = 'rsp = rbp, then pop rbp: this frame is gone'; pc++; }
      else if (ln === 'ret') { const c = pop(); note = 'pop the return address and jump back'; if (c.v.endsWith('main')) { snap(note, 17); snap('back in main: eax = ' + R.eax + ' is fact(' + arg + ')', -2); break; } pc = 14; }
      else break;
      norm(); snap(note);
    }
    return T;
  }
  // The simulator above keeps the real instruction order; rendering below shows registers and the stack.
  let ASMT = {};
  const asmT = a => ASMT[a] || (ASMT[a] = asmTrace(a));
  function asmSVG(st) {
    const T = asmT(st.arg), s = T[Math.min(st.k6, T.length - 1)]; let o = `<text class="lkc-s" x="24" y="22">stack memory · addresses fall as it grows · one cell = 8 bytes (illustrative addresses)</text>`;
    const addrs = Object.keys(s.mem).map(Number).sort((a, b) => b - a), top = 44; let y = top;
    addrs.forEach((a, i) => { const c = s.mem[a], yy = top + i * 36;
      o += `<rect class="lkc-cell ${c.k}" x="276" y="${yy}" width="270" height="32" rx="6"/><text class="lkc-t" x="290" y="${yy + 20}" style="font-size:12px">${esc(String(c.v))}</text><text class="lkc-m" x="268" y="${yy + 20}" text-anchor="end" style="font-size:10.5px">0x${(a & 0xfff).toString(16).padStart(3, '0')}</text>`;
      if (a === s.rsp) o += `<text class="lkc-big" x="558" y="${yy + 21}" style="fill:var(--bad)">◀ rsp</text>`;
      if (a === s.rbp) o += `<text class="lkc-big" x="${a === s.rsp ? 626 : 558}" y="${yy + 21}" style="fill:var(--accent)">◀ rbp</text>`;
    });
    if (!addrs.length) o += `<text class="lkc-m" x="276" y="64">(empty)</text>`;
    const hh = Math.max(addrs.length * 36, 40) + top; o += `<text class="lkc-m" x="276" y="${hh + 18}" style="font-size:11px">top of stack is at the bottom of this picture</text>`;
    o += `<rect class="lkc-card" x="24" y="44" width="170" height="130" rx="12"/><text class="lkc-s" x="38" y="66">registers</text>`;
    [['eax', s.eax], ['edi', s.edi]].forEach(([r, v], i) => o += `<text class="lkc-t" x="38" y="${92 + i * 26}">${r} = ${v}</text>`);
    return SVG(700, Math.max(340, hh + 40), o);
  }

  // ---------- 7. CPS and trampolines (run for real in the page) ----------
  const trampoline = f => (...a) => { let r = f(...a); while (typeof r === 'function') r = r(); return r; };
  const sumPlain = n => n === 0 ? 0 : n + sumPlain(n - 1);
  const sumTramp = trampoline(function go(n, acc) { return n === 0 ? acc : () => go(n - 1, acc + n); });
  const sumCps = (n, k) => n === 0 ? k(0) : sumCps(n - 1, v => k(n + v));
  const sumCpsT = (n, k) => n === 0 ? () => k(0) : () => sumCpsT(n - 1, v => () => k(n + v));
  const runLive = f => { const t0 = performance.now(); try { const r = f(); return { ok: true, r, ms: performance.now() - t0 }; } catch (e) { return { ok: false, r: e.constructor.name + ': ' + e.message, ms: performance.now() - t0 }; } };
  const RUNS = {
    plain: ['Plain recursion', n => runLive(() => sumPlain(n)), 'each pending + waits on the stack'],
    cps: ['Continuation-passing', n => runLive(() => sumCps(n, v => v)), 'every call is a tail call, but JavaScript has no tail-call elimination, and invoking the continuation chain recurses too'],
    tramp: ['Trampolined tail call', n => runLive(() => sumTramp(n, 0)), 'each step returns a thunk to a loop: the stack stays flat'],
    cpsT: ['CPS + trampoline', n => runLive(() => { let r = sumCpsT(n, v => v); while (typeof r === 'function') r = r(); return r; }), 'the "what to do next" chain lives on the heap as closures, not on the stack'],
  };

  Course.register({
    id: 'control',
    state: () => ({ kind: 'loop', p: 3, m1: null, fn: 'fact', n: 4, k: 0, dv: 25, loop: false, tn: 4, tt: 0, opt: 'O1', hand: [], u: 0, arg: 2, k6: 0, n7: 4, res7: {} }),
    steps: [
      // 1 ─────────────────
      {
        title: 'if and while are jumps', tag: 'Concept',
        body: `<p>The CPU has no <code>if</code> or <code>while</code>. It runs instructions in order, and a <b>jump</b> changes which instruction comes next. A conditional jump jumps only when a test is true.</p><p>Step the machine. Watch the program counter <b>pc</b>, the jump arrows, and the output.</p>`,
        note: ['Structured code, flat result', 'A compiler turns every loop and branch into compare-and-jump instructions like these. Real instruction sets have <code>jmp</code>, <code>je</code>, <code>jne</code>, <code>jg</code>... The compilers course shows how in <a href="../compilers/index.html#/ssa">Control Flow &amp; SSA</a>.'],
        scene(api) {
          const st = api.st; let timer = null;
          if (!st.m1) st.m1 = s1(st.kind, st.p);
          const draw = () => api.svg(jumpSVG(st.m1));
          const stop = () => { clearInterval(timer); timer = null; const b = document.querySelector('#overlay [data-a=run]'); if (b) b.textContent = '▶ Run'; };
          const reset = () => { stop(); st.m1 = s1(st.kind, st.p); draw(); api.refresh(); };
          const o = api.overlay(`<button class="sbtn ${st.kind === 'loop' ? 'pri' : ''}" data-k="loop">while loop</button><button class="sbtn ${st.kind === 'if' ? 'pri' : ''}" data-k="if">if / else</button><span class="slider"><span data-l>${st.kind === 'loop' ? 'repeat' : 'x'}</span> <input type="range" min="1" max="6" value="${st.p}" data-p><b>${st.p}</b></span><button class="sbtn" data-a="step">Step</button><button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('input', e => { if (e.target.dataset.p === undefined) return; st.p = +e.target.value; e.target.nextElementSibling.textContent = st.p; reset(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.k) { st.kind = b.dataset.k; o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); o.querySelector('[data-l]').textContent = st.kind === 'loop' ? 'repeat' : 'x'; reset(); }
            else if (b.dataset.a === 'step') { stop(); s1Step(st.m1); draw(); api.refresh(); }
            else if (b.dataset.a === 'reset') reset();
            else if (timer) stop(); else { if (st.m1.done) reset(); b.textContent = '⏸ Pause'; timer = setInterval(() => { s1Step(st.m1); draw(); api.refresh(); if (st.m1.done) stop(); }, 420); } });
          api.onLeave(stop); draw();
        },
        code: st => st.kind === 'loop'
          ? { title: 'The Python behind it', lines: [`i = ${N(0)}`, `${K('while')} i &lt; ${N(st.p)}:`, `    print(i)`, `    i = i + ${N(1)}`], hl: HL1.loop[Math.min(st.m1 ? st.m1.pc : 0, 5)] }
          : { title: 'The Python behind it', lines: [`x = ${N(st.p)}`, `${K('if')} x &gt; ${N(3)}:`, `    print(${S('"big"')})`, `${K('else')}:`, `    print(${S('"small"')})`], hl: HL1.if[Math.min(st.m1 ? st.m1.pc : 0, 5)] },
        panel: st => { const m = st.m1 || s1(st.kind, st.p); return { title: 'Machine', rows: [{ k: 'pc', v: m.pc, hl: true }, { k: 'Instructions run', v: m.steps }, { k: 'Variable', v: Object.entries(m.v).map(([k, v]) => k + ' = ' + v).join(', ') || '-' }, { k: 'Output', v: m.out.join(' ') || '-' }], foot: m.taken != null ? 'The last jump was <b>taken</b>.' : '' }; },
      },
      // 2 ─────────────────
      {
        title: 'The call stack', tag: 'Play',
        body: `<p>Each function call gets a <b>frame</b>: its arguments, its local variables, and a <b>return address</b> (where to resume in the caller). Frames pile up on the <b>call stack</b> and are removed when the call returns.</p><p>Step through a real trace of <code>fact</code> or <code>fib</code> and watch it grow and shrink.</p>`,
        note: ['Fibonacci repeats work', 'Naive <code>fib(5)</code> makes 15 calls, <code>fib(10)</code> makes 177, <code>fib(20)</code> makes 21,891. The stack only ever holds one path from the root, which is why its depth is just n.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => api.svg(stackSVG(st));
          const stop = () => { clearInterval(timer); timer = null; const b = document.querySelector('#overlay [data-a=run]'); if (b) b.textContent = '▶ Auto'; };
          const mx = () => trace(st.fn, st.n).ev.length;
          const o = api.overlay(`<button class="sbtn ${st.fn === 'fact' ? 'pri' : ''}" data-f="fact">factorial</button><button class="sbtn ${st.fn === 'fib' ? 'pri' : ''}" data-f="fib">fibonacci</button><span class="slider">n <input type="range" min="1" max="${st.fn === 'fact' ? 6 : 5}" value="${st.n}" data-n><b>${st.n}</b></span><button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="run">▶ Auto</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('input', e => { if (e.target.dataset.n === undefined) return; stop(); st.n = +e.target.value; e.target.nextElementSibling.textContent = st.n; st.k = 0; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.f) { stop(); st.fn = b.dataset.f; st.n = Math.min(st.n, st.fn === 'fact' ? 6 : 5); st.k = 0; const r = o.querySelector('[data-n]'); r.max = st.fn === 'fact' ? 6 : 5; r.value = st.n; r.nextElementSibling.textContent = st.n; o.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('pri', x === b)); }
            else if (b.dataset.a === 'n') { stop(); st.k = Math.min(mx(), st.k + 1); } else if (b.dataset.a === 'b') { stop(); st.k = Math.max(0, st.k - 1); } else if (b.dataset.a === 'r') { stop(); st.k = 0; }
            else if (b.dataset.a === 'run') { if (timer) return stop(); if (st.k >= mx()) st.k = 0; b.textContent = '⏸ Pause'; timer = setInterval(() => { st.k++; draw(); api.refresh(); if (st.k >= mx()) stop(); }, 520); }
            draw(); api.refresh(); });
          api.onLeave(stop); draw();
        },
        code: st => { const tr = trace(st.fn, st.n), e = st.k ? tr.ev[st.k - 1] : null; return { title: 'Python', lines: FN2[st.fn].map(esc), hl: !e ? [] : e.t === 'call' ? [0, 1] : e.base ? [2] : [3] }; },
        panel: st => { const tr = trace(st.fn, st.n), F = framesAt(st.fn, tr, st.k); return { title: st.fn + '(' + st.n + ')', rows: [{ k: 'Frames now', v: F.st.length, hl: true }, { k: 'Deepest', v: tr.maxD + ' frames' }, { k: 'Calls in total', v: tr.calls }, { k: 'Final result', v: tr.res }], foot: 'Each event is one call or one return. The picture is a real replay of the recursion, not an animation script.' }; },
      },
      // 3 ─────────────────
      {
        title: 'Stack overflow', tag: 'Play',
        body: `<p>The stack is a <b>fixed-size region</b>. Recursion that goes too deep runs out of room: a <b>stack overflow</b>. Languages detect it differently, with different limits. Drag the depth.</p><p>Switch to <b>loop</b>: iteration reuses one frame, so the same depth costs nothing.</p>`,
        note: ['Measured here', 'Python, Node, Java and C limits are measurements from this machine (Python 3.12 and 3.13: limit 1000; Node 22; Java 26 default stack; gcc -O0 with an 8 MB stack). They depend on frame size, flags and version; the Java and Node numbers change from run to run. Python\'s limit is a safety setting: <code>sys.setrecursionlimit</code>.'],
        scene(api) {
          const st = api.st, draw = () => api.svg(overSVG(st));
          const o = api.overlay(`<span class="slider" style="min-width:300px">depth <input type="range" min="10" max="70" value="${st.dv}" data-d style="width:200px"><b>${fmt(depthOf(st.dv))}</b></span><button class="sbtn ${!st.loop ? 'pri' : ''}" data-l="0">recursion</button><button class="sbtn ${st.loop ? 'pri' : ''}" data-l="1">loop</button>`, 'bottom');
          o.addEventListener('input', e => { if (e.target.dataset.d === undefined) return; st.dv = +e.target.value; e.target.nextElementSibling.textContent = fmt(depthOf(st.dv)); draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; st.loop = b.dataset.l === '1'; o.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: st.loop ? 'The loop version' : 'The recursive version', lines: st.loop ? [`${K('def')} count(n):`, `    total = ${N(0)}`, `    ${K('for')} i ${K('in')} range(n):`, `        total += ${N(1)}`, `    ${K('return')} total      ${C('# one frame, any n')}`] : [`${K('def')} count(n):`, `    ${K('if')} n == ${N(0)}:`, `        ${K('return')} ${N(0)}`, `    ${K('return')} ${N(1)} + count(n - ${N(1)})`, '', C('# count(5000) in CPython raises:'), C('# RecursionError: maximum recursion depth exceeded')], hl: [] }),
        panel: st => { const d = depthOf(st.dv); return { title: 'Depth ' + fmt(d), rows: LIM.map(L => ({ k: L.n, v: st.loop ? 'ok' : d > L.lim ? 'overflow' : 'ok', hl: !st.loop && d > L.lim })), foot: st.loop ? 'A loop keeps one frame no matter how many iterations.' : (LIM.filter(L => d > L.lim)[0] ? '<b>' + LIM.filter(L => d > L.lim)[0].n + ':</b> ' + LIM.filter(L => d > L.lim)[0].err : 'Everyone survives at this depth.') }; },
      },
      // 4 ─────────────────
      {
        title: 'Tail calls', tag: 'Play',
        body: `<p>A <b>tail call</b> is a call that is the very last thing a function does, like <code>return sum_to(n-1, acc+n)</code>. The caller has nothing left to do, so its frame could be <b>reused</b> instead of kept: tail-call optimisation (TCO).</p><p>Step both machines. Then compare real compiler output.</p>`,
        note: ['Who does it?', '<b>Scheme</b> requires it. <b>Scala</b> optimises self-recursive tail calls (<code>@tailrec</code> checks it). <b>Python</b> and <b>Java</b> do not. JavaScript\'s spec requires it, but only Safari\'s engine implements it. <b>C, C++ and Rust</b> compilers often do it when optimising, but nothing guarantees it. The assembly below is real gcc 16 output for <code>sum_to</code>.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => api.svg(tailSVG(st));
          const stop = () => { clearInterval(timer); timer = null; const b = document.querySelector('#overlay [data-a=run]'); if (b) b.textContent = '▶ Auto'; };
          const o = api.overlay(`<span class="slider">n <input type="range" min="1" max="8" value="${st.tn}" data-n><b>${st.tn}</b></span><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="run">▶ Auto</button><button class="sbtn" data-a="r">Reset</button><button class="sbtn ${st.opt === 'O1' ? 'pri' : ''}" data-o="O1">gcc -O1</button><button class="sbtn ${st.opt === 'O2' ? 'pri' : ''}" data-o="O2">gcc -O2</button>`, 'bottom');
          o.addEventListener('input', e => { if (e.target.dataset.n === undefined) return; stop(); st.tn = +e.target.value; e.target.nextElementSibling.textContent = st.tn; st.tt = 0; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.o) { st.opt = b.dataset.o; o.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('pri', x === b)); }
            else if (b.dataset.a === 'n') { stop(); st.tt = Math.min(st.tn + 2, st.tt + 1); } else if (b.dataset.a === 'r') { stop(); st.tt = 0; }
            else if (b.dataset.a === 'run') { if (timer) return stop(); if (st.tt >= st.tn + 2) st.tt = 0; b.textContent = '⏸ Pause'; timer = setInterval(() => { st.tt++; draw(); api.refresh(); if (st.tt >= st.tn + 2) stop(); }, 480); }
            draw(); api.refresh(); });
          api.onLeave(stop); draw();
        },
        code: st => ({ title: 'gcc ' + (st.opt === 'O1' ? '-O1' : '-O2') + ' -S -masm=intel (real, trimmed)', lines: GCC[st.opt].map(l => /;/.test(l) ? esc(l.split(';')[0]) + C('; ' + esc(l.split(';')[1].trim())) : esc(l)), hl: [st.opt === 'O1' ? 9 : 12] }),
        panel: st => ({ title: 'sum_to(' + st.tn + ', 0)', rows: [{ k: 'Frames without TCO', v: Math.min(Math.max(st.tt, 0), st.tn + 1) || 0, hl: true }, { k: 'Frames with TCO', v: st.tt ? 1 : 0, hl: true }, { k: 'Scheme', v: 'required' }, { k: 'Scala', v: '@tailrec (self calls)' }, { k: 'Python / Java', v: 'no' }, { k: 'JavaScript', v: 'spec yes, Safari only' }, { k: 'C / Rust', v: 'optimiser may' }], foot: st.opt === 'O1' ? 'At -O1 the recursive <b>call</b> is still there.' : 'At -O2 gcc rewrote the recursion as a <b>loop</b> (and unrolled it by two).' }),
      },
      // 5 ─────────────────
      {
        title: 'Exceptions unwind the stack', tag: 'Play',
        body: `<p>When code <b>raises</b> an exception, the runtime looks for a handler in the current frame; if none, it <b>destroys that frame</b> and tries the caller, and so on up the stack. This is <b>unwinding</b>. No handler anywhere: the program crashes with a traceback.</p><p>Click frames to place a <code>try/except</code>, then raise. The full story is in <a href="#/errors">Errors, Exceptions &amp; Results</a>.</p>`,
        note: ['Cleanup on the way', '<code>finally</code> blocks (and C++ destructors, Python <code>with</code>) run as frames unwind. The uncaught output on the right is a real traceback from Python 3.12, with the caret marker lines removed.'],
        scene(api) {
          const st = api.st, draw = () => api.svg(exSVG(st));
          onId(api, id => { const i = +id.slice(1); st.hand = st.hand.includes(i) ? st.hand.filter(x => x !== i) : [...st.hand, i]; st.u = 0; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="n">Unwind one frame ▶</button><button class="sbtn" data-a="all">Run to end</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const E = exSim(st.hand, 0);
            if (b.dataset.a === 'n') st.u = Math.min(E.stop, st.u + 1); else if (b.dataset.a === 'all') st.u = E.stop; else st.u = 0;
            draw(); api.refresh(); });
          draw();
        },
        code: st => { const E = exSim(st.hand, st.u); return { title: E.state === 'crash' ? 'Real Python 3.12 traceback (trimmed)' : 'app.py', lines: E.state === 'crash' ? EXT.map(esc) : [`${K('def')} read_int(text):`, `    ${K('return')} int(text)      ${C('# raises ValueError for "x"')}`, `${K('def')} parse(line):  ${K('return')} read_int(line)`, `${K('def')} load(lines): ${K('return')} [parse(x) ${K('for')} x ${K('in')} lines]`, `${K('def')} main():       ${K('return')} load([${S('"7"')}, ${S('"x"')}])`, `main()`], hl: E.state === 'crash' ? [11] : [1] }; },
        panel: st => { const E = exSim(st.hand, st.u); return { title: 'Unwinding', rows: [{ k: 'State', v: E.state, hl: E.state === 'crash' || E.state === 'caught' }, { k: 'Handlers placed', v: st.hand.map(i => EXF[i]).join(', ') || 'none' }, { k: 'Frames popped', v: Math.min(st.u, E.stop) + ' / ' + E.stop }, { k: 'Handler runs in', v: E.caught >= 0 ? EXF[E.caught] + '()' : 'nowhere' }], foot: 'The <b>nearest</b> handler up the stack wins.' }; },
      },
      // 6 ─────────────────
      {
        title: 'A call in machine code', tag: 'Deep dive',
        body: `<p>What does <code>call</code> really do? <b>Push the return address, jump.</b> The function pushes the old frame pointer, sets up its own, and reserves space for locals. <code>leave</code> and <code>ret</code> undo all of it.</p><p>This steps real gcc output for <code>fact</code> on x86-64 through a tiny simulator. More in <a href="../compilers/index.html#/codegen">Calling Conventions &amp; Code Generation</a>.</p>`,
        note: ['Simplified', 'The assembly is real <code>gcc -O0 -masm=intel</code> output for the recursive <code>fact</code> (labels renamed, quotes dropped). The simulator runs only those instructions; addresses and the saved-register cells are illustrative. Arguments travel in <code>edi</code>; the result comes back in <code>eax</code> (System V ABI).'],
        scene(api) {
          const st = api.st, draw = () => api.svg(asmSVG(st));
          const o = api.overlay(`<span class="slider">fact( <input type="range" min="1" max="3" value="${st.arg}" data-a2><b>${st.arg}</b> )</span><button class="sbtn" data-a="b">◀</button><button class="sbtn pri" data-a="n">Step ▶</button><button class="sbtn" data-a="end">Run to end</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('input', e => { if (e.target.dataset.a2 === undefined) return; st.arg = +e.target.value; e.target.nextElementSibling.textContent = st.arg; st.k6 = 0; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const T = asmT(st.arg);
            if (b.dataset.a === 'n') st.k6 = Math.min(T.length - 1, st.k6 + 1); else if (b.dataset.a === 'b') st.k6 = Math.max(0, st.k6 - 1); else if (b.dataset.a === 'end') st.k6 = T.length - 1; else st.k6 = 0;
            draw(); api.refresh(); });
          draw();
        },
        code: st => { const T = asmT(st.arg), s = T[Math.min(st.k6, T.length - 1)]; return { title: 'fact (gcc -O0, Intel syntax)', lines: ASM.map(esc), hl: s.pc >= 0 ? [s.pc] : [] }; },
        panel: st => { const T = asmT(st.arg), s = T[Math.min(st.k6, T.length - 1)]; return { title: 'Step ' + (st.k6 + 1) + ' / ' + T.length, rows: [{ k: 'Doing', v: '' }, { k: 'eax', v: s.eax }, { k: 'edi', v: s.edi }, { k: 'Frames on stack', v: Object.values(s.mem).filter(c => c.k === 'ret').length }], foot: esc(s.note) }; },
      },
      // 7 ─────────────────
      {
        title: 'Continuations and trampolines', tag: 'Deep dive',
        body: `<p>If the language will not remove tail calls, you can do it yourself. A <b>trampoline</b>: each step <b>returns</b> a thunk (a function that does the next step) and a loop calls it, so the stack stays flat. <b>Continuation-passing style</b> passes "what to do next" as an argument; combined with a trampoline the continuations live on the <b>heap</b>.</p><p>These run <b>for real</b> in your browser. Pick a depth and run each.</p>`,
        note: ['Where this shows up', 'Compilers for functional languages often use CPS as an intermediate form, and <code>async</code>/<code>await</code> is compiled into state machines that are continuations in disguise. Clojure\'s <code>recur</code> and <code>trampoline</code> exist for this reason: the JVM does not remove tail calls.'],
        scene(api) {
          const st = api.st; const N7 = [1000, 10000, 100000, 1000000];
          const draw = () => { api.stage.innerHTML = `<div class="lkc-pg">${Object.keys(RUNS).map(k => { const r = st.res7[k]; return `<div class="lkc-res ${r ? (r.ok ? 'good' : 'bad') : ''}"><h5>${RUNS[k][0]}</h5><div class="v">${r ? (r.ok ? 'sum(1..' + fmt(r.n) + ') = ' + fmt(r.r) : esc(r.r)) : 'not run yet'}</div><div class="m">${r ? r.ms.toFixed(1) + ' ms (measured in this tab) · ' : ''}${RUNS[k][2]}</div></div>`; }).join('')}</div>`; };
          const o = api.overlay(`<span class="slider">n <input type="range" min="0" max="3" value="${N7.indexOf(st.n7) < 0 ? 0 : N7.indexOf(st.n7)}" data-n><b>${fmt(st.n7)}</b></span><button class="sbtn pri" data-a="go">Run all four</button><button class="sbtn" data-a="clr">Clear</button>`, 'bottom');
          o.addEventListener('input', e => { if (e.target.dataset.n === undefined) return; st.n7 = N7[+e.target.value]; e.target.nextElementSibling.textContent = fmt(st.n7); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.a === 'go') { st.res7 = {}; Object.keys(RUNS).forEach(k => { const r = RUNS[k][1](st.n7); r.n = st.n7; st.res7[k] = r; }); } else st.res7 = {};
            draw(); api.refresh(); });
          draw();
        },
        code: () => ({ title: 'JavaScript (what runs in the page)', lines: [C('// plain: n + sum(n - 1) waits on the stack'), `${K('const')} sum = n =&gt; n === ${N(0)} ? ${N(0)} : n + sum(n - ${N(1)});`, '', C('// trampoline: return a thunk, let a loop call it'), `${K('const')} trampoline = f =&gt; (...a) =&gt; {`, `  ${K('let')} r = f(...a);`, `  ${K('while')} (${K('typeof')} r === ${S("'function'")}) r = r();`, `  ${K('return')} r;`, '};', `${K('const')} sumT = trampoline(${K('function')} go(n, acc) {`, `  ${K('return')} n === ${N(0)} ? acc : () =&gt; go(n - ${N(1)}, acc + n);`, '});', C('// sumT(1000000, 0) → 500000500000, flat stack')] }),
        panel: st => ({ title: 'Results', rows: Object.keys(RUNS).map(k => ({ k: RUNS[k][0], v: st.res7[k] ? (st.res7[k].ok ? 'ok' : 'stack overflow') : '-', hl: st.res7[k] && !st.res7[k].ok })), foot: 'Plain and plain-CPS overflow somewhere around 10,000 deep in Node (a browser tab differs). The trampolined versions do not.' }),
      },
      // 8 ─────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Jumps build all control flow, calls push frames, the stack is finite, tail calls and trampolines flatten it, and exceptions pop frames until a handler. Optional quiz:</p>`,
        quiz: [
          { q: 'Why does infinite recursion end with an error instead of running forever?', o: ['The compiler detects it', 'Each call needs a frame and the stack is a finite region', 'The CPU limits loops', 'Python restarts the call'], a: 1, why: 'Frames pile up until the stack is exhausted: RecursionError in Python, StackOverflowError in Java, a segfault in C.' },
          { q: 'Why can a tail call reuse the caller\'s frame?', o: ['It is faster', 'The caller has nothing left to do after the call returns', 'The callee has no locals', 'Frames are optional'], a: 1, why: 'The result is returned straight through, so the caller\'s locals and return address are no longer needed except to forward the value.' },
          { q: 'An exception is raised in read_int(); only main() has a handler. What happens to parse() and load()?', o: ['They keep running', 'They are skipped and their frames are unwound', 'The handler runs inside them', 'The program exits at once'], a: 1, why: 'The runtime pops frame after frame (running finally blocks) until it reaches main()\'s handler.' },
        ],
        scene(api) { api.svg(stackSVG({ fn: 'fact', n: 3, k: 3 })); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Jumps', sub: 'jmp / jg', v: 'if, while' }, { k: 'Call stack', sub: 'frames', v: 'push / pop' }, { k: 'Overflow', sub: 'finite stack', v: 'limits differ' }, { k: 'Tail call', sub: 'reuse frame', v: 'sometimes' }, { k: 'Unwinding', sub: 'exceptions', v: 'pop to handler' }] }),
      },
    ],
  });
})();
