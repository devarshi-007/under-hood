// Lesson · The Stack & Function Calls
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage svg.scene.na{animation:none} svg .box.stack-lim polygon{fill:color-mix(in srgb,var(--bad) 8%,transparent);stroke:var(--bad);stroke-dasharray:6 4}
    svg .box.ghost.skg polygon{stroke-opacity:.4;fill:transparent} svg .pill.stk-bad rect{fill:var(--bad)} svg .pill.stk-bad text{fill:#fff} svg .stack-limt{fill:var(--bad);font:700 12px var(--mono)}
    svg .box.stack-shake{animation:shake .3s 2}
    .stack-chain{font:700 13px var(--mono)} .stack-chain i{font-style:normal;color:var(--ink3);margin:0 4px}`;
  document.head.appendChild(css);
  const paint = (api, html) => { const again = !!api.stage.firstElementChild; api.svg(html); if (again) api.stage.firstElementChild.classList.add('na'); };
  const cw = f => st => { const c = f(st); c.lines = c.lines.map(l => '<span>' + l + '</span>'); return c; };
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const C = { main: '#4f86e8', twice: '#f4a51c', inc: '#b46ad6', area: '#f4a51c', mul: '#b46ad6' };
  const HUES = ['#4f86e8', '#16a394', '#f4a51c', '#e0663d', '#b46ad6', '#3fa34d', '#d1497a', '#5b6ee0', '#c79a1a'];

  // A tower of slabs, bottom → top. Each slot: { t: label, a: right-face label, tint, ghost, on, pop }
  function tower(slots, o = {}) {
    const W = o.W || 3.8, D = o.D || 1.7, H = o.H || 0.6, g = 0.07;
    let s = Iso.box(-0.5, -0.5, -0.35, W + 1, D + 1, 0.35, { cls: 'board' });
    slots.forEach((sl, k) => {
      const z = k * H, h = H - g, cls = sl.ghost ? 'ghost skg' : sl.on ? 'on' : sl.tint ? 'tint' : 'plain';
      const txt = (sl.t != null ? Iso.textL(W / 2, D, z + h / 2, sl.t, sl.ghost ? 'dark' : '', o.fs || 12) : '') +
        (sl.a != null ? Iso.textR(W, D / 2, z + h / 2, sl.a, sl.ghost ? 'dark' : '', 10) : '');
      const b = Iso.box(0, 0, z, W, D, h, { cls: cls + (sl.pop ? ' pop' : '') + (sl.bad ? ' stack-shake' : ''), extra: txt });
      s += sl.tint ? `<g style="--tint:${sl.tint}">${b}</g>` : b;
    });
    return { s, W, D, H, zTop: k => (k + 1) * H - g };
  }
  // keep the frame the same size while the tower grows / shrinks
  const reserve = (W, D, z) => { Iso.P(0, 0, z); Iso.P(W, D, z); };

  // ---------- tiny TINY-8+ interpreter for the CALL/RET trace ----------
  const PROG = [
    ['LDI 3', 'A ← 3', 'main'], ['CALL 4', 'call twice', 'main'], ['OUT', 'show A', 'main'], ['HLT', 'stop', 'main'],
    ['CALL 7', 'twice: call inc', 'twice'], ['CALL 7', 'call inc again', 'twice'], ['RET', 'back to main', 'twice'],
    ['LDB 15', 'inc: B ← mem[15] = 1', 'inc'], ['ADD', 'A ← A + B', 'inc'], ['RET', 'back to caller', 'inc'],
  ];
  const owner = a => a == null ? '' : PROG[a - 1] ? PROG[a - 1][2] : '';
  const fresh = () => ({ pc: 0, a: 0, b: 0, sp: 32, st: [], out: '–', halt: false, last: null, n: 0 });
  function exec(m) {
    if (m.halt) return;
    const [ins] = PROG[m.pc], [op, arg] = ins.split(' '), x = +arg; m.last = m.pc; m.pc++; m.n++; m.pushed = m.popped = false;
    if (op === 'LDI') m.a = x;
    else if (op === 'LDB') m.b = 1;
    else if (op === 'ADD') m.a = (m.a + m.b) & 255;
    else if (op === 'OUT') m.out = m.a;
    else if (op === 'HLT') m.halt = true;
    else if (op === 'CALL') { m.sp--; m.st.push(m.pc); m.pushed = true; m.pc = x; }
    else if (op === 'RET') { m.pc = m.st.pop(); m.sp++; m.popped = true; }
  }

  // ---------- scripted frames trace (C) ----------
  const FR = (name, slots) => ({ name, slots });
  const TRACE = [
    { hl: 9, say: 'main starts. Its frame holds the local x.', fr: [FR('main', [['x', '?']])] },
    { hl: 4, say: 'area(3, 4) is called: a new frame is pushed.', fr: [FR('main', [['x', '?']]), FR('area', [['ret', 'main'], ['w', 3], ['h', 4], ['s', '?']])] },
    { hl: 0, say: 'area calls mul(w, h): another frame on top.', fr: [FR('main', [['x', '?']]), FR('area', [['ret', 'main'], ['w', 3], ['h', 4], ['s', '?']]), FR('mul', [['ret', 'area'], ['a', 3], ['b', 4], ['r', '?']])] },
    { hl: 1, say: 'mul works only with its own locals.', fr: [FR('main', [['x', '?']]), FR('area', [['ret', 'main'], ['w', 3], ['h', 4], ['s', '?']]), FR('mul', [['ret', 'area'], ['a', 3], ['b', 4], ['r', 12]])] },
    { hl: 2, say: 'return r: mul\'s frame is about to vanish.', fr: [FR('main', [['x', '?']]), FR('area', [['ret', 'main'], ['w', 3], ['h', 4], ['s', '?']]), FR('mul', [['ret', 'area'], ['a', 3], ['b', 4], ['r', 12]])] },
    { hl: 5, say: 'Popped! The answer lands in area\'s local s.', fr: [FR('main', [['x', '?']]), FR('area', [['ret', 'main'], ['w', 3], ['h', 4], ['s', 12]])] },
    { hl: 6, say: 'return s: area\'s frame is popped too.', fr: [FR('main', [['x', '?']]), FR('area', [['ret', 'main'], ['w', 3], ['h', 4], ['s', 12]])] },
    { hl: 9, say: 'Back in main: x = 12.', fr: [FR('main', [['x', 12]])] },
    { hl: 10, say: 'printf prints 12. Every helper\'s locals are gone.', fr: [FR('main', [['x', 12]])], out: '12' },
  ];
  const CSRC = ['<span class="k">int</span> mul(<span class="k">int</span> a, <span class="k">int</span> b) {', '    <span class="k">int</span> r = a * b;', '    <span class="k">return</span> r;', '}',
    '<span class="k">int</span> area(<span class="k">int</span> w, <span class="k">int</span> h) {', '    <span class="k">int</span> s = mul(w, h);', '    <span class="k">return</span> s;', '}', '<span class="k">int</span> main() {',
    '    <span class="k">int</span> x = area(<span class="n">3</span>, <span class="n">4</span>);', '    printf(<span class="s">"%d"</span>, x);', '}'];

  // ---------- factorial trace ----------
  function factTrace(n) {
    const T = [{ fr: [], hl: 4, say: `main calls fact(${n})` }];
    const fr = [];
    for (let k = n; k >= 1; k--) { fr.push({ k, r: null }); T.push({ fr: fr.map(f => ({ ...f })), hl: k === 1 ? 1 : 2, say: k === 1 ? 'fact(1) hits the base case: returns 1' : `fact(${k}) needs fact(${k - 1}) first…`, push: true }); }
    let acc = 1;
    for (let k = 1; k <= n; k++) {
      acc *= k; fr[fr.length - 1].r = acc;
      T.push({ fr: fr.map(f => ({ ...f })), hl: k === 1 ? 1 : 2, say: k === 1 ? 'fact(1) returns 1' : `fact(${k}) returns ${k} × ${acc / k} = ${acc}`, ret: true });
      fr.pop();
    }
    T.push({ fr: [], hl: 4, say: `Done: fact(${n}) = ${acc}`, done: acc });
    return T;
  }

  Course.register({
    id: 'stack',
    state: () => ({ plates: [7, 42], pushes: 0, A: 9, mem: [], m: fresh(), ti: 0, n: 4, fi: 0, deep: 0, crash: false }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A stack of plates', tag: 'Concept',
        body: `<p>Picture a stack of plates. You can only <b>push</b> a plate onto the top, or <b>pop</b> the top one off. The last plate on is the first one off.</p>
               <p>That rule is called <b>LIFO</b> (last in, first out), and it's all a <b>stack</b> is. Push and pop a few.</p>`,
        note: ['Everyday stacks', 'Your browser\'s Back button and every app\'s Undo are stacks: the most recent thing comes off first.'],
        scene(api) {
          const st = api.st;
          const draw = pop => {
            Iso.reset(46);
            const slots = st.plates.map((v, k) => ({ t: v, on: true, pop: pop && k === st.plates.length - 1 }));
            const T = tower(slots, { W: 3.2, D: 3.2, H: 0.5, fs: 14 });
            let s = T.s;
            reserve(3.2, 3.2, 8 * 0.5 + 1.2);
            if (st.plates.length) s += Iso.pill(1.6, 1.6, T.zTop(st.plates.length - 1), 'top: ' + st.plates[st.plates.length - 1], 'acc', 46);
            else s += Iso.pill(1.6, 1.6, 0, 'empty stack', 'soft', 40);
            paint(api, Iso.svg(s, 40, 560, 420));
          };
          const o = api.overlay(`<button class="sbtn pri" id="skpush">⬇ Push</button><button class="sbtn" id="skpop">⬆ Pop</button>`, 'bottom');
          o.querySelector("#skpush").onclick = () => {
            if (st.plates.length >= 8) return api.toast('Stack full! No room for another plate');
            st.plates.push(1 + Math.floor(Math.random() * 99)); st.pushes++; draw(true); api.refresh();
          };
          o.querySelector("#skpop").onclick = () => {
            if (!st.plates.length) return api.toast('Nothing to pop: the stack is empty');
            const v = st.plates.pop(); draw(); api.refresh(); api.toast(`Popped <b>${v}</b>, the last one pushed`);
          };
          draw();
        },
        code: cw(st => ({ title: 'A stack in Python', lines: ['stack = []', 'stack.append(x)   <span class="c"># push onto the top</span>', 'x = stack.pop()   <span class="c"># pop the top</span>', '', `stack = [${st.plates.map(v => `<span class="n">${v}</span>`).join(', ')}]`, `<span class="c">#        bottom ${st.plates.length > 1 ? '…' : ''} top →</span>`], hl: [4] })),
        panel: st => ({ title: 'The stack', rows: [{ k: 'Plates', v: st.plates.length }, { k: 'Top', sub: 'the only one you can touch', v: st.plates.length ? st.plates[st.plates.length - 1] : '–', hl: true }, { k: 'Bottom', sub: 'first in, last out', v: st.plates[0] ?? '–' }] }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The stack pointer', tag: 'Concept',
        body: `<p>In a CPU the stack is just a region of <b>memory</b>, plus one register, the <b>stack pointer</b> (<code>SP</code>), holding the address of the top.</p>
               <p><b>PUSH</b> moves SP down one cell and stores A there. <b>POP</b> reads it back and moves SP up. Nothing is really "moved": only SP changes.</p>`,
        note: ['Extension', 'TINY-8 has no stack, so this lesson adds one: <b>32 bytes</b> of memory, a <code>SP</code> register and <code>PUSH</code>/<code>POP</code>/<code>CALL</code>/<code>RET</code>. Like most real CPUs, the stack <b>grows downward</b>: from address 31 towards 24.'],
        scene(api) {
          const st = api.st;
          const draw = pop => {
            Iso.reset(40);
            const slots = [];
            for (let k = 0; k < 8; k++) {
              const addr = 31 - k, used = k < st.mem.length;
              slots.push(used ? { t: st.mem[k], a: '@' + addr, tint: '#4f86e8', pop: pop && k === st.mem.length - 1 } : { t: '', a: '@' + addr, ghost: true });
            }
            const T = tower(slots, { W: 3.4, D: 1.8, H: 0.58, fs: 14 });
            let s = T.s;
            const k = st.mem.length - 1;
            s += Iso.pill(4.9, -0.9, k >= 0 ? T.zTop(k) - 0.25 : 0, `SP = ${32 - st.mem.length}`, 'acc');
            s += Iso.pill(-1.2, 3.4, 0.4, `A = ${st.A}`, 'on');
            paint(api, Iso.svg(s, 40, 560, 420));
          };
          const o = api.overlay(`<span class="slider">A <input type="range" min="0" max="255" value="${st.A}" id="skav"><b>${st.A}</b></span><button class="sbtn pri" id="skpush">PUSH A</button><button class="sbtn" id="skpop">POP A</button>`, 'bottom');
          const av = o.querySelector("#skav");
          av.oninput = () => { st.A = +av.value; av.nextElementSibling.textContent = av.value; st.op = null; draw(); api.refresh(); };
          o.querySelector("#skpush").onclick = () => {
            if (st.mem.length >= 8) return api.toast('SP hit address 24: the stack is full');
            st.mem.push(st.A); st.op = 'push'; draw(true); api.refresh();
          };
          o.querySelector("#skpop").onclick = () => {
            if (!st.mem.length) return api.toast('SP = 32: nothing to pop');
            st.A = st.mem.pop(); av.value = st.A; av.nextElementSibling.textContent = st.A; st.op = 'pop'; draw(); api.refresh();
          };
          draw();
        },
        code: cw(st => ({ title: 'TINY-8+ extension', lines: ['<span class="c">; PUSH A</span>', 'SP ← SP − <span class="n">1</span>', 'mem[SP] ← A', '', '<span class="c">; POP A</span>', 'A ← mem[SP]', 'SP ← SP + <span class="n">1</span>', '', `<span class="c">; now: SP = ${32 - st.mem.length}, mem[SP] = ${st.mem.length ? st.mem[st.mem.length - 1] : '(empty)'}</span>`],
          hl: st.op === 'push' ? [1, 2] : st.op === 'pop' ? [5, 6] : [8] })),
        panel: st => ({ title: 'Registers', rows: [{ k: 'A', v: st.A }, { k: 'SP', sub: 'address of the top', v: 32 - st.mem.length, hl: true }, { k: 'mem[SP]', v: st.mem.length ? st.mem[st.mem.length - 1] : '–' }, { k: 'Items', v: st.mem.length + ' / 8' }],
          foot: 'SP = 32 means "empty": it points just past the stack\'s highest cell.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'CALL and RET', tag: 'Play',
        body: `<p>A <b>function call</b> is a jump that remembers its way home. <b>CALL</b> pushes the <b>return address</b> (the next instruction) and jumps. <b>RET</b> pops it back into <code>PC</code>.</p>
               <p>Step through: <code>main</code> calls <code>twice</code>, which calls <code>inc</code> two times. Watch the stack grow and shrink.</p>`,
        note: ['Why a stack?', 'A plain register could remember one return address. But <code>twice</code> calls <code>inc</code> while main is still waiting. Nested calls finish in reverse order, exactly LIFO.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => {
            const m = st.m; Iso.reset(42);
            const names = ['twice', 'inc'];
            const slots = m.st.map((r, k) => ({ t: `ret → ${r} (${owner(r)})`, a: '@' + (31 - k), tint: C[names[k]] || '#888', pop: m.pushed && k === m.st.length - 1 }));
            for (let k = m.st.length; k < 4; k++) slots.push({ t: '', a: '@' + (31 - k), ghost: true });
            const T = tower(slots, { W: 4.4, D: 1.8, H: 0.62 });
            let s = T.s;
            s += Iso.pill(5.9, -0.9, m.st.length ? T.zTop(m.st.length - 1) - 0.25 : 0, `SP = ${m.sp}`, 'acc');
            const where = m.halt ? 'halted' : PROG[m.pc][2];
            s += Iso.pill(-1.0, 3.6, 0.3, `PC = ${m.pc}  (${where})`, '');
            s += Iso.pill(-1.0, 3.6, 1.5, `A = ${m.a}   OUT = ${m.out}`, 'on');
            paint(api, Iso.svg(s, 40, 560, 420));
          };
          const step = () => {
            const m = st.m; if (m.halt) { stop(); return api.toast('HLT: program finished. Press Reset.'); }
            exec(m); draw(); api.refresh();
            if (m.pushed && m.st.length === 2 && !st.saw2) { st.saw2 = true; api.toast('Two return addresses waiting: inc returns to twice, twice to main'); }
            if (m.halt) { stop(); api.toast(`Output: <b>${m.out}</b>. 3 + 1 + 1, via two nested calls`); }
          };
          const o = api.overlay(`<button class="sbtn pri" id="skstp">Step ▶</button><button class="sbtn" id="skrun">▶ Auto</button><button class="sbtn" id="skrst">Reset</button>`, 'bottom');
          const stop = () => { clearInterval(timer); timer = null; o.querySelector("#skrun").textContent = '▶ Auto'; };
          o.querySelector("#skstp").onclick = () => { stop(); step(); };
          o.querySelector("#skrun").onclick = () => { if (timer) return stop(); if (st.m.halt) st.m = fresh(); timer = setInterval(step, 800); o.querySelector("#skrun").textContent = '⏸ Pause'; };
          o.querySelector("#skrst").onclick = () => { stop(); st.m = fresh(); draw(); api.refresh(); };
          api.onLeave(stop);
          draw();
        },
        code: cw(st => ({ title: 'TINY-8+ program', lines: PROG.map(([ins, c], i) => `<span class="n">${String(i).padStart(2, ' ')}</span>  ${i === 0 ? 'main: ' : i === 4 ? 'twice:' : i === 7 ? 'inc:  ' : '      '} <span class="k">${ins.padEnd(7, ' ')}</span><span class="c">; ${c}</span>`).concat(['<span class="n">15</span>  data:  <span class="n">1</span>']),
          hl: st.m.halt ? [3] : [st.m.pc] })),
        panel: st => ({ title: 'CPU state', rows: [{ k: 'PC', sub: 'next instruction', v: st.m.pc, hl: true }, { k: 'A', v: st.m.a }, { k: 'SP', v: st.m.sp }, { k: 'Stack depth', v: st.m.st.length }, { k: 'Output', v: st.m.out }],
          foot: st.m.last == null ? 'Press Step to run one instruction.' : `Just ran <code>${PROG[st.m.last][0]}</code>${st.m.pushed ? ': pushed return address <b>' + st.m.st[st.m.st.length - 1] + '</b>' : st.m.popped ? ': popped it into PC' : ''}.` }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Stack frames', tag: 'Concept',
        body: `<p>Functions also need scratch space for their <b>local variables</b>. So each call pushes a whole <b>stack frame</b>: return address, arguments and locals together.</p>
               <p>When the function returns, the frame is popped and its locals simply disappear. Step through the C program.</p>`,
        note: ['That\'s why', 'Returning a pointer to a local variable in C is a classic bug: the moment the function returns, that frame is gone and the next call reuses the memory.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const t = TRACE[st.ti]; Iso.reset(36);
            const slots = [], marks = [];
            t.fr.forEach(f => { marks.push([slots.length, f.name, f.slots.length]); f.slots.forEach(([k, v]) => slots.push({ t: k === 'ret' ? `return to ${v}` : `${k} = ${v}`, tint: C[f.name] })); });
            const T = tower(slots, { W: 3.6, D: 1.8, H: 0.55, fs: 12 });
            let s = T.s;
            reserve(3.6, 1.8, 9 * 0.55 + 1);
            marks.forEach(([k0, name, n]) => s += Iso.pill(5.6, -1.2, k0 * 0.55 + n * 0.55 / 2 - 0.1, name + '()', marks[marks.length - 1][1] === name ? 'acc' : 'soft'));
            s += Iso.pill(1.8, 0.9, 9 * 0.55 + 1.6, t.say, t.out ? 'acc' : '');
            paint(api, Iso.svg(s, 40, 600, 440));
          };
          const o = api.overlay(`<button class="sbtn" id="skbk">◀ Back</button><button class="sbtn pri" id="skfw">Step ▶</button><button class="sbtn" id="skrst">Reset</button>`, 'bottom');
          o.querySelector("#skbk").onclick = () => { st.ti = Math.max(0, st.ti - 1); draw(); api.refresh(); };
          o.querySelector("#skfw").onclick = () => { if (st.ti === TRACE.length - 1) return api.toast('Program done. Press Reset to replay'); st.ti++; draw(); api.refresh(); };
          o.querySelector("#skrst").onclick = () => { st.ti = 0; draw(); api.refresh(); };
          draw();
        },
        code: cw(st => ({ title: 'area.c', lines: CSRC, hl: [TRACE[st.ti].hl] })),
        panel: st => { const t = TRACE[st.ti], top = t.fr[t.fr.length - 1]; return { title: 'Top frame: ' + top.name + '()', rows: top.slots.map(([k, v]) => ({ k, v, hl: v === 12 })).concat([{ k: 'Frames on stack', v: t.fr.length }]), foot: t.out ? 'Printed: <b>12</b>' : 'Only the top frame is "alive" right now.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Recursion: factorial', tag: 'Play',
        body: `<p>A function can even call <b>itself</b>. <code>fact(4)</code> = 4 × <code>fact(3)</code>, and so on down to <code>fact(1)</code> = 1, the <b>base case</b>.</p>
               <p>Each call gets its own frame with its own <code>n</code>. Watch the frames pile up, then unwind as the answers multiply back.</p>`,
        note: ['Under the hood', 'The four <code>n</code>s never clash, because each lives in a different frame at a different address.'],
        scene(api) {
          const st = api.st; let timer = null, T = factTrace(st.n);
          const draw = () => {
            const t = T[st.fi]; Iso.reset(40);
            const slots = [{ t: 'main', tint: HUES[0] }].concat(t.fr.map((f, i) => ({ t: f.r == null ? `fact(${f.k})  n=${f.k}` : `fact(${f.k}) = ${f.r}`, tint: f.r == null ? HUES[(i + 1) % HUES.length] : null, on: f.r != null, pop: t.push && i === t.fr.length - 1 })));
            const TT = tower(slots, { W: 3.8, D: 1.8, H: 0.55, fs: 12 });
            let s = TT.s;
            reserve(3.8, 1.8, 8 * 0.55 + 1.2);
            s += Iso.pill(1.9, 0.9, TT.zTop(slots.length - 1), t.done ? `= ${t.done}` : t.say, t.done ? 'acc' : t.ret ? 'on' : '', 44);
            paint(api, Iso.svg(s, 40, 600, 460));
          };
          const step = () => { if (st.fi >= T.length - 1) { stop(); return; } st.fi++; draw(); api.refresh(); if (st.fi === T.length - 1) { stop(); api.toast(`fact(${st.n}) = <b>${T[st.fi].done}</b>, using ${st.n} frames at the peak`); } };
          const o = api.overlay(`<span class="slider">n <input type="range" min="1" max="7" value="${st.n}" id="sknv"><b>${st.n}</b></span><button class="sbtn pri" id="skrun">▶ Run</button><button class="sbtn" id="skstp">Step</button>`, 'bottom');
          const stop = () => { clearInterval(timer); timer = null; o.querySelector("#skrun").textContent = '▶ Run'; };
          const nv = o.querySelector("#sknv");
          nv.oninput = () => { stop(); st.n = +nv.value; nv.nextElementSibling.textContent = st.n; T = factTrace(st.n); st.fi = 0; draw(); api.refresh(); };
          o.querySelector("#skrun").onclick = () => { if (timer) return stop(); if (st.fi >= T.length - 1) st.fi = 0; timer = setInterval(step, 650); o.querySelector("#skrun").textContent = '⏸ Pause'; };
          o.querySelector("#skstp").onclick = () => { stop(); if (st.fi >= T.length - 1) st.fi = 0; else step(); draw(); api.refresh(); };
          api.onLeave(stop);
          draw();
        },
        code: cw(st => { const T = factTrace(st.n), t = T[Math.min(st.fi, T.length - 1)]; return { title: 'fact.c', lines: ['<span class="k">int</span> fact(<span class="k">int</span> n) {', '    <span class="k">if</span> (n <= <span class="n">1</span>) <span class="k">return</span> <span class="n">1</span>;      <span class="c">// base case</span>', '    <span class="k">return</span> n * fact(n - <span class="n">1</span>);   <span class="c">// recursive call</span>', '}', `fact(<span class="n">${st.n}</span>);`], hl: [t.hl] }; }),
        panel: st => { const T = factTrace(st.n), t = T[Math.min(st.fi, T.length - 1)]; return { title: 'Recursion', rows: [{ k: 'Frames now', sub: 'fact() calls alive', v: t.fr.length, hl: true }, { k: 'Peak frames', v: st.n }, { k: 'Phase', v: t.done ? 'done' : t.ret ? 'unwinding' : t.fr.length ? 'calling' : 'start' }, { k: 'Result', v: t.done || '…' }], foot: t.say }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Stack overflow', tag: 'Deep dive',
        body: `<p>Forget the base case and the function calls itself <b>forever</b>. Every call pushes another frame, and the stack has a fixed size.</p>
               <p>When <code>rsp</code> runs past the limit, the CPU touches memory it doesn't own and the OS kills the program: a <b>stack overflow</b>. Keep recursing.</p>`,
        note: ['Real numbers', 'Linux gives a program\'s main thread an <b>8 MB</b> stack by default (<code>ulimit -s</code> prints 8192). With 48-byte frames that\'s about 174,000 calls before the crash.'],
        scene(api) {
          const st = api.st; let timer = null; const LIM = 9;
          const draw = () => {
            Iso.reset(38);
            const slots = [{ t: 'main', tint: HUES[0] }];
            for (let k = 1; k <= st.deep; k++) slots.push({ t: `forever(${k})`, tint: st.crash ? '#d9534f' : HUES[k % HUES.length], pop: k === st.deep && !st.crash, bad: st.crash });
            const T = tower(slots, { W: 3.8, D: 1.8, H: 0.5 });
            let s = T.s;
            s += Iso.box(-0.3, -0.3, LIM * 0.5, 4.4, 2.4, 0.02, { cls: 'stack-lim' });
            const [lx, ly] = Iso.P(-0.3, 2.1, LIM * 0.5);
            s += `<text class="stack-limt" x="${lx - 10}" y="${ly + 4}" text-anchor="end">stack limit</text>`;
            reserve(3.8, 1.8, (LIM + 2) * 0.5);
            if (st.crash) s += Iso.pill(1.9, 0.9, T.zTop(slots.length - 1), 'Segmentation fault', 'stk-bad', 80);
            paint(api, Iso.svg(s, 40, 600, 460));
          };
          const rec = () => {
            if (st.crash) return;
            st.deep++; if (st.deep >= LIM) { st.crash = true; stop(); api.toast('💥 Stack overflow! The OS kills the program'); }
            draw(); api.refresh();
          };
          const o = api.overlay(`<button class="sbtn pri" id="skone">Call forever() once</button><button class="sbtn" id="skrun">▶ Let it run</button><button class="sbtn" id="skrst">Reset</button>`, 'bottom');
          const stop = () => { clearInterval(timer); timer = null; o.querySelector("#skrun").textContent = '▶ Let it run'; };
          o.querySelector("#skone").onclick = rec;
          o.querySelector("#skrun").onclick = () => { if (timer) return stop(); if (st.crash) { st.crash = false; st.deep = 0; } timer = setInterval(rec, 380); o.querySelector("#skrun").textContent = '⏸ Pause'; };
          o.querySelector("#skrst").onclick = () => { stop(); st.crash = false; st.deep = 0; draw(); api.refresh(); };
          api.onLeave(stop);
          draw();
        },
        code: cw(st => ({ title: 'x86-64: what each call does', lines: ['<span class="c">// forever(n) calls forever(n+1)</span>', 'forever:', '    <span class="k">push</span> rbp        <span class="c">; rsp -= 8</span>', '    <span class="k">mov</span>  rbp, rsp', '    <span class="k">sub</span>  rsp, <span class="n">32</span>    <span class="c">; locals</span>', '    <span class="k">add</span>  edi, <span class="n">1</span>', '    <span class="k">call</span> forever    <span class="c">; rsp -= 8</span>',
          '', `<span class="c">; rsp = 0x${(0x7ffffffde000 - st.deep * 48).toString(16)}</span>`, st.crash ? '<span class="s">Segmentation fault (core dumped)</span>' : '<span class="c">; …still going</span>'], hl: [st.crash ? 9 : 6] })),
        panel: st => ({ title: 'Stack usage', rows: [{ k: 'Frames', v: st.deep + 1 }, { k: 'Bytes used', sub: '48 per frame', v: (st.deep + 1) * 48 }, { k: 'Status', v: st.crash ? 'CRASHED' : 'running', hl: st.crash }],
          foot: 'The famous Q&amp;A site <b>Stack Overflow</b> (2008) is named after this crash.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>One register and a patch of memory give us functions, local variables and recursion. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'You PUSH 5, then PUSH 9, then POP. What comes out?', o: ['5', '9', '14', 'Nothing'], a: 1, why: 'Last in, first out: 9 was pushed last.' },
          { q: 'What does CALL push onto the stack?', o: ['The function\'s code', 'The return address', 'The value of A', 'The whole memory'], a: 1, why: 'RET pops it back into PC so execution continues after the call.' },
          { q: 'Why does recursion without a base case crash?', o: ['The CPU overheats', 'Each call adds a frame until the stack runs out', 'The PC overflows', 'Functions can\'t call themselves'], a: 1, why: 'Frames pile up until SP passes the stack limit.' },
        ],
        scene(api) {
          Iso.reset(30);
          const slots = [{ t: 'main', tint: HUES[0] }, { t: 'fact(3)  n=3', tint: HUES[1] }, { t: 'fact(2)  n=2', tint: HUES[2] }, { t: 'fact(1)  n=1', tint: HUES[3] }];
          const T = tower(slots, { W: 3.8, D: 1.8, H: 0.55 });
          paint(api, Iso.svg(T.s + Iso.pill(1.9, 0.9, T.zTop(3), 'SP → top frame', 'acc', 44), 40, 560, 400));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Stack', sub: 'last in, first out', v: 'LIFO' }, { k: 'SP', sub: 'points at the top', v: 'PUSH / POP' }, { k: 'CALL / RET', sub: 'save and restore PC', v: 'return address' }, { k: 'Frame', sub: 'locals per call', v: 'recursion' }],
          foot: 'Next up: <b>pipelining</b>, how a CPU works on several instructions at the same time.' }),
      },
    ],
  });
})();
