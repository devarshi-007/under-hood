// Lesson · Processes & Threads
(() => {
  const css = document.createElement('style');
  css.textContent = `
    svg .box.ok .ft{fill:#3ccf6e} svg .box.ok .fr{fill:#1f9a4b}
    svg .box.bad .ft{fill:#ff5a5a} svg .box.bad .fr{fill:#b23b3b}
    .pr-flat text{font:600 13px var(--sans);fill:var(--ink)} .pr-flat .mono{font:600 12.5px var(--mono)} .pr-flat .sm{font:500 11.5px var(--sans);fill:var(--ink2)}
    .pr-flat .seg{stroke:var(--ink);stroke-width:1.5} .pr-flat .gap{fill:var(--panel);stroke:var(--line);stroke-dasharray:5 4}
    .pr-flat .fr1{fill:var(--on);stroke:var(--ink);stroke-width:1.2} .pr-flat .hp{fill:#4d8dff;stroke:var(--ink);stroke-width:1.2}
    .pr-flat .cd{fill:var(--face-l)} .pr-flat .dt{fill:var(--accent)} .pr-flat .wt{fill:#fff;font:700 12px var(--mono)}
    .pr-flat .col{fill:var(--panel);stroke:var(--line);stroke-width:1.5} .pr-flat .col.blk{stroke:var(--bad);stroke-dasharray:6 4}
    .pr-flat .op{fill:var(--panel2);stroke:var(--line)} .pr-flat .op.cur{fill:var(--on-soft);stroke:var(--on);stroke-width:2}
    .pr-flat .op.lk{fill:color-mix(in srgb,var(--accent) 14%,var(--panel2))}
    .pr-flat .mem{fill:var(--face-l)} .pr-flat .memv{font:800 44px var(--mono);fill:var(--on)} .pr-flat .meml{fill:#fff;font:700 12px var(--sans)}
    .pr-flat .lock{fill:var(--panel);stroke:var(--ink);stroke-width:1.5} .pr-flat .lock.held{fill:var(--accent-soft);stroke:var(--accent)}
    .pr-flat .dead{fill:var(--bad)} .pr-flat .okb{fill:var(--accent)} .pr-flat .deadt{fill:#fff;font:800 18px var(--sans)}
    .pr-flat .pop{animation:prpop .35s cubic-bezier(.2,1.6,.4,1)} @keyframes prpop{from{transform:scale(.6);opacity:0}}
  `;
  document.head.appendChild(css);

  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const timers = api => {
    const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
    api.onLeave(clear);
    return { after: (ms, f) => ids.push(setTimeout(f, ms)), every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
  };
  const paint = (api, html) => { const had = api.stage.querySelector('svg.scene'); api.svg(html); if (had) api.stage.querySelector('svg.scene').style.animation = 'none'; };
  const TINTS = ['#4d8dff', '#e86fb0', '#3ccf6e', '#b48cff', '#ff8a4c', '#4cc9d9'];

  // ---------- the two-thread machine (race, mutex, deadlock) ----------
  const OPS = {
    race: [['load', 'mov eax, [counter]', 'eax ← counter'], ['add', 'add eax, 1', 'eax ← eax + 1'], ['store', 'mov [counter], eax', 'counter ← eax']],
    mutex: [['lock', 'lock(&m)', 'wait for m, take it', 'A'], ['load', 'mov eax, [counter]', 'eax ← counter'], ['add', 'add eax, 1', 'eax ← eax + 1'], ['store', 'mov [counter], eax', 'counter ← eax'], ['unlock', 'unlock(&m)', 'release m', 'A']],
  };
  const DL = {
    bad: [[['lock', 'lock(&A)', '', 'A'], ['lock', 'lock(&B)', '', 'B'], ['work', 'move money', ''], ['unlock', 'unlock(&B)', '', 'B'], ['unlock', 'unlock(&A)', '', 'A']],
          [['lock', 'lock(&B)', '', 'B'], ['lock', 'lock(&A)', '', 'A'], ['work', 'move money', ''], ['unlock', 'unlock(&A)', '', 'A'], ['unlock', 'unlock(&B)', '', 'B']]],
    good: [[['lock', 'lock(&A)', '', 'A'], ['lock', 'lock(&B)', '', 'B'], ['work', 'move money', ''], ['unlock', 'unlock(&B)', '', 'B'], ['unlock', 'unlock(&A)', '', 'A']],
           [['lock', 'lock(&A)', '', 'A'], ['lock', 'lock(&B)', '', 'B'], ['work', 'move money', ''], ['unlock', 'unlock(&B)', '', 'B'], ['unlock', 'unlock(&A)', '', 'A']]],
  };
  const newM = progs => ({ progs, pc: [0, 0], reg: [0, 0], counter: 0, locks: {}, done: [0, 0], last: -1, lost: 0, blocked: [false, false] });
  // run one instruction of thread i; returns 'ok' | 'blocked' | 'lost'
  function stepT(m, i) {
    const op = m.progs[i][m.pc[i]]; let r = 'ok';
    if (op[0] === 'lock') { if (m.locks[op[3]] != null && m.locks[op[3]] !== i) { m.blocked[i] = true; m.last = i; return 'blocked'; } m.locks[op[3]] = i; }
    if (op[0] === 'unlock') delete m.locks[op[3]];
    if (op[0] === 'load') m.reg[i] = m.counter;
    if (op[0] === 'add') m.reg[i]++;
    if (op[0] === 'store') { if (m.reg[i] !== m.counter + 1) { m.lost++; r = 'lost'; } m.counter = m.reg[i]; }
    m.blocked[i] = false; m.last = i;
    m.pc[i] = (m.pc[i] + 1) % m.progs[i].length;
    if (m.pc[i] === 0) m.done[i]++;
    return r;
  }
  const canRun = (m, i) => { const op = m.progs[i][m.pc[i]]; return !(op[0] === 'lock' && m.locks[op[3]] != null && m.locks[op[3]] !== i); };

  function drawMachine(api, m, o = {}) {
    const W = 640, H = 430, cw = 210, rh = 34, rows = m.progs[0].length;
    let s = `<svg class="scene pr-flat" viewBox="0 0 ${W} ${H}">`;
    [0, 1].forEach(i => {
      const x = i ? W - 20 - cw : 20, y0 = 30, blk = m.blocked[i];
      s += `<rect class="col ${blk ? 'blk' : ''}" x="${x}" y="${y0}" width="${cw}" height="${rows * rh + 110}" rx="12"/>`;
      s += `<text x="${x + 14}" y="${y0 + 24}" style="font-weight:800">Thread ${i + 1}</text><text class="sm" x="${x + cw - 14}" y="${y0 + 24}" text-anchor="end">${blk ? '⏳ blocked' : 'loops: ' + m.done[i]}</text>`;
      m.progs[i].forEach((op, k) => {
        const y = y0 + 38 + k * rh, cur = m.pc[i] === k;
        s += `<rect class="op ${cur ? 'cur' : ''} ${op[0] === 'lock' || op[0] === 'unlock' ? 'lk' : ''}" x="${x + 10}" y="${y}" width="${cw - 20}" height="${rh - 6}" rx="6"/>`;
        s += `<text class="mono" x="${x + 22}" y="${y + 19}">${cur ? '▶ ' : '  '}${op[1]}</text>`;
      });
      if (!o.noReg) s += `<text class="mono" x="${x + 14}" y="${y0 + 38 + rows * rh + 26}">eax = <tspan style="fill:var(--accent);font-weight:800">${m.reg[i]}</tspan></text>`;
    });
    // middle: memory + locks
    const mx = W / 2 - 75;
    if (!o.noCounter) {
      s += `<rect class="mem" x="${mx}" y="60" width="150" height="110" rx="12"/><text class="meml" x="${W / 2}" y="84" text-anchor="middle">counter (shared)</text><text class="memv" x="${W / 2}" y="142" text-anchor="middle">${m.counter}</text>`;
    }
    const locks = [...new Set(m.progs.flat().filter(op => op[3]).map(op => op[3]))];
    locks.forEach((L, k) => {
      const y = o.noCounter ? 70 + k * 80 : 200, held = m.locks[L] != null, x = o.noCounter ? mx : mx + 15;
      s += `<rect class="lock ${held ? 'held' : ''}" x="${x}" y="${y}" width="${o.noCounter ? 150 : 120}" height="58" rx="10"/><text x="${x + (o.noCounter ? 75 : 60)}" y="${y + 24}" text-anchor="middle">${held ? '🔒' : '🔓'} lock ${o.noCounter ? L : 'm'}</text><text class="sm" x="${x + (o.noCounter ? 75 : 60)}" y="${y + 44}" text-anchor="middle">${held ? 'held by T' + (m.locks[L] + 1) : 'free'}</text>`;
    });
    if (o.banner) s += `<g class="pop" style="transform-origin:${W / 2}px ${H - 50}px"><rect class="${o.banner[1]}" x="${W / 2 - 150}" y="${H - 76}" width="300" height="48" rx="12"/><text class="deadt" x="${W / 2}" y="${H - 45}" text-anchor="middle">${o.banner[0]}</text></g>`;
    paint(api, s + '</svg>');
  }
  // random interleaving of 1000 increments per thread
  function runMany(m, n = 1000) {
    let guard = 0;
    while ((m.done[0] < n || m.done[1] < n) && guard++ < 1e6) {
      const ready = [0, 1].filter(i => m.done[i] < n && canRun(m, i));
      if (!ready.length) break;
      // threads run in bursts of a few instructions, like real time slices
      const i = ready[Math.floor(Math.random() * ready.length)], burst = 1 + Math.floor(Math.random() * 4);
      for (let b = 0; b < burst && m.done[i] < n && canRun(m, i); b++) stepT(m, i);
    }
  }

  const fixWS = L => { L.steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const c = f(st); c.lines = c.lines.map(l => l.replace(/(^|>)( +)(?=<|$)/g, (m, a, sp) => a + '\u00a0'.repeat(sp.length))); return c; }; } }); return L; };
  Course.register(fixWS({
    id: 'processes',
    state: () => ({ procs: [], nextPid: 1201, mem: { frames: ['main'], heap: [] }, fk: 0, thr: 2, asProc: false, ctr: [0, 0, 0, 0], race: newM([OPS.race, OPS.race]), mtx: newM([OPS.mutex, OPS.mutex]), dl: newM(DL.bad), dlFix: false }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Program vs process', tag: 'Concept',
        body: `<p>A <b>program</b> is a file on disk: a recipe. A <b>process</b> is that program <b>running</b>: the cooking. One recipe can be cooked many times at once.</p>
               <p>Each process gets its own memory and an ID number, the <b>PID</b>. Click the program to launch it. Click a process to kill it.</p>`,
        note: ['Look around', 'Open Task Manager (Windows), Activity Monitor (Mac) or run <code>ps aux</code> (Linux). A typical laptop runs hundreds of processes right now.'],
        scene(api) {
          const st = api.st, t = timers(api);
          let fresh = null;
          const draw = () => {
            Iso.reset(32);
            let s = Iso.box(-.4, -.4, -.4, 13, 7.6, .4, { cls: 'board' });
            s += Iso.box(.2, 1, 0, 3.4, 4.6, .5, { cls: 'plain', extra: Iso.textL(1.9, 5.6, .25, 'DISK', '', 11) });
            s += Iso.box(.9, 2.4, .5, 2, 1.8, 1.4, { cls: 'click', id: 'prog', extra: Iso.textL(1.9, 4.2, 1.2, 'editor', '', 11) });
            s += Iso.box(5, .3, 0, 7.4, 6.6, .3, { cls: 'board', extra: Iso.textL(8.7, 6.9, .15, 'RAM', '', 9) });
            if (fresh != null) { const k = st.procs.findIndex(p => p.pid === fresh); if (k >= 0) s += Iso.line([[2.9, 3.3, .55], [5.6 + (k % 2) * 3.4 + 1.3, .9 + Math.floor(k / 2) * 2.1 + .7, .35]], 'wire live'); }
            st.procs.forEach((p, k) => {
              const x = 5.6 + (k % 2) * 3.4, y = .9 + Math.floor(k / 2) * 2.1;
              s += `<g style="--tint:${p.c}">` + Iso.box(x, y, .3, 2.6, 1.4, 1, { cls: 'tint click' + (p.pid === fresh ? ' pop' : ''), id: 'p' + p.pid, extra: Iso.textL(x + 1.3, y + 1.4, .8, 'PID ' + p.pid, '', 11) }) + '</g>';
            });
            if (!st.procs.length) s += Iso.pill(1.9, 3.3, 1.9, 'click to run', 'soft blink', 40);
            paint(api, Iso.svg(s, 30));
            api.refresh();
          };
          onClick(api, id => {
            if (id === 'prog') {
              if (st.procs.length >= 6) { api.toast('RAM is full in this toy. Kill one first.'); return; }
              const p = { pid: st.nextPid++, c: TINTS[st.procs.length % TINTS.length], mem: 40 + Math.floor(Math.random() * 30) };
              st.procs.push(p); fresh = p.pid; draw(); t.clear(); t.after(900, () => { fresh = null; draw(); });
              if (st.procs.length === 3) api.toast('Three processes, one program file');
            } else if (id[0] === 'p') { st.procs = st.procs.filter(p => 'p' + p.pid !== id); fresh = null; draw(); }
          });
          draw();
        },
        code: st => ({ title: '$ ps -C editor', lines: ['  PID  RSS    CMD'].concat(st.procs.map(p => `<span class="n">${String(p.pid).padStart(5, ' ')}</span>  ${String(p.mem).padStart(2, ' ')} MB  editor`)).concat(st.procs.length ? [] : ['<span class="c">  (no editor processes running)</span>']), hl: st.procs.length ? [st.procs.length] : [] }),
        panel: st => ({ title: 'Program vs process', rows: [{ k: 'Program files', sub: 'on disk', v: 1 }, { k: 'Processes', sub: 'in RAM, running', v: st.procs.length, hl: true }, { k: 'RAM used', v: st.procs.reduce((a, p) => a + p.mem, 0) + ' MB' }],
          foot: 'Each process thinks it has the machine to itself: its own memory (remember <b>virtual memory</b>?), its own registers, its own open files. The OS keeps them apart.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Inside a process\'s memory', tag: 'Play',
        body: `<p>Every process gets the same layout. <b>Code</b> (the instructions) at the bottom, then <b>data</b> (global variables), then the <b>heap</b> for memory you ask for with <code>malloc</code>, growing up.</p>
               <p>At the top sits the <b>stack</b>, one frame per function call, growing down. Call functions and allocate memory.</p>`,
        note: ['Stack overflow', 'On Linux the main stack is usually limited to <b>8 MB</b>. Recursion that never stops runs right off the end, and the program crashes. Yes, that\'s where the website got its name.'],
        scene(api) {
          const st = api.st, M = st.mem;
          const draw = () => {
            const W = 640, H = 430, x = 150, w = 230, top = 24, bot = 404, sf = 30, hb = 22;
            let s = `<svg class="scene pr-flat" viewBox="0 0 ${W} ${H}">`;
            s += `<rect class="gap" x="${x}" y="${top}" width="${w}" height="${bot - top}" rx="8"/>`;
            // code + data at the bottom
            s += `<rect class="seg cd" x="${x}" y="${bot - 46}" width="${w}" height="46" rx="6"/><text class="wt" x="${x + w / 2}" y="${bot - 18}" text-anchor="middle">code (text)</text>`;
            s += `<rect class="seg dt" x="${x}" y="${bot - 84}" width="${w}" height="38"/><text class="wt" x="${x + w / 2}" y="${bot - 60}" text-anchor="middle">data: int count = 0;</text>`;
            M.heap.forEach((h, k) => { const y = bot - 84 - (k + 1) * hb; s += `<rect class="hp ${k === M.heap.length - 1 ? 'pop' : ''}" style="transform-origin:${x + w / 2}px ${y + 10}px" x="${x}" y="${y}" width="${w}" height="${hb}"/><text class="wt" x="${x + w / 2}" y="${y + 15}" text-anchor="middle">heap: malloc(${h})</text>`; });
            M.frames.forEach((f, k) => { const y = top + k * sf; s += `<rect class="fr1 ${k === M.frames.length - 1 ? 'pop' : ''}" style="transform-origin:${x + w / 2}px ${y + 14}px" x="${x}" y="${y}" width="${w}" height="${sf}"/><text class="mono" style="fill:#2a1d00" x="${x + w / 2}" y="${y + 20}" text-anchor="middle">${f}() frame</text>`; });
            const sEnd = top + M.frames.length * sf, hEnd = bot - 84 - M.heap.length * hb;
            s += `<text class="sm" x="${x + w / 2}" y="${(sEnd + hEnd) / 2 + 4}" text-anchor="middle">free space</text>`;
            s += `<text x="${x + w + 14}" y="${sEnd - 8}">↓ stack grows down</text><text x="${x + w + 14}" y="${hEnd + 16}">↑ heap grows up</text>`;
            s += `<text class="mono sm" x="${x - 12}" y="${top + 12}" text-anchor="end">0x7ffc…</text><text class="mono sm" x="${x - 12}" y="${bot - 6}" text-anchor="end">0x400000</text>`;
            s += `<text class="sm" x="${x - 12}" y="${top + 30}" text-anchor="end">high addresses</text><text class="sm" x="${x - 12}" y="${bot - 24}" text-anchor="end">low addresses</text>`;
            paint(api, s + '</svg>');
            api.refresh();
          };
          const o = api.overlay(`<button class="sbtn pri" id="call">Call helper()</button><button class="sbtn" id="ret">Return</button><button class="sbtn pri" id="mal">malloc(64)</button><button class="sbtn" id="fre">free</button>`, 'bottom');
          o.querySelector('#call').onclick = () => { if (M.frames.length >= 6) { api.toast('💥 Stack overflow! The stack ran into its limit.'); M.frames = ['main']; } else M.frames.push(M.frames.length === 1 ? 'helper' : 'helper' + M.frames.length); draw(); };
          o.querySelector('#ret').onclick = () => { if (M.frames.length > 1) M.frames.pop(); else api.toast('main() can\'t return in this toy: that would end the process'); draw(); };
          o.querySelector('#mal').onclick = () => { if (M.heap.length >= 6) { api.toast('malloc returned NULL: out of memory'); return; } M.heap.push([64, 128, 32, 256, 16, 512][M.heap.length]); draw(); };
          o.querySelector('#fre').onclick = () => { M.heap.pop(); draw(); };
          draw();
        },
        code: st => ({ title: 'Where each thing lives (C)', lines: ['<span class="k">int</span> count = <span class="n">0</span>;            <span class="c">// data</span>', '', '<span class="k">void</span> helper(<span class="k">int</span> n) {      <span class="c">// code</span>', '    <span class="k">int</span> local = n * <span class="n">2</span>;    <span class="c">// stack</span>', '}', '<span class="k">int</span> main() {', '    <span class="k">char</span> *p = malloc(<span class="n">64</span>);  <span class="c">// heap</span>', '    helper(<span class="n">5</span>);            <span class="c">// new frame</span>', '    free(p);', '}'],
          hl: st.mem.frames.length > 1 ? [3] : st.mem.heap.length ? [6] : [5] }),
        panel: st => ({ title: 'Memory regions', rows: [{ k: 'Stack frames', v: st.mem.frames.length, hl: st.mem.frames.length > 1 }, { k: 'Heap blocks', v: st.mem.heap.length }, { k: 'Heap bytes', v: st.mem.heap.reduce((a, b) => a + b, 0) + ' B', hl: st.mem.heap.length > 0 }],
          foot: 'Stack memory frees itself when a function returns. Heap memory stays until you call <code>free</code>. Forget, and you have a <b>memory leak</b>.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'fork() and exec(): making processes', tag: 'Play',
        body: `<p>On Unix, a new process is born in two moves. <code>fork()</code> makes an almost exact <b>copy</b> of the current process. <code>exec()</code> then <b>replaces</b> the copy's program with a new one.</p>
               <p>Watch your shell run <code>ls</code>. Press <b>Step</b>.</p>`,
        note: ['One call, two returns', '<code>fork()</code> is called once but returns <b>twice</b>: in the parent it returns the child\'s PID, in the child it returns 0. That\'s how each copy knows which one it is.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const F = [ // [parent label, child label|null, child cls, parent pill, child pill]
            ['bash', null, '', 'bash waits for a command', null],
            ['bash', 'bash', 'pop', 'fork()', 'an exact copy'],
            ['bash', 'bash', '', 'fork() → 1302', 'fork() → 0'],
            ['bash', 'ls', 'on', 'waitpid(1302)', 'execvp("ls")'],
            ['bash', 'ls', 'on', 'waiting…', 'printing files'],
            ['bash', null, '', 'child exited, status 0', null],
          ];
          const draw = () => {
            const f = F[st.fk];
            Iso.reset(36);
            let s = Iso.box(-.4, -.4, -.4, 11, 6.4, .4, { cls: 'board' });
            if (f[1]) s += Iso.line([[2.4, 2.6, .02], [7.2, 2.6, .02]], st.fk === 1 ? 'wire live' : 'wire');
            s += `<g style="--tint:#4d8dff">` + Iso.box(.6, 1.2, 0, 2.8, 2.8, 1.6, { cls: 'tint', extra: Iso.textL(2, 4, 1.05, f[0], 'big', 16) + Iso.textL(2, 4, .5, 'PID 1301', '', 10) }) + '</g>';
            if (f[1]) s += `<g style="--tint:${f[1] === 'ls' ? '#3ccf6e' : '#4d8dff'}">` + Iso.box(6, 1.2, 0, 2.8, 2.8, 1.6, { cls: 'tint ' + f[2], extra: Iso.textL(7.4, 4, 1.05, f[1], 'big', 16) + Iso.textL(7.4, 4, .5, 'PID 1302', '', 10) }) + '</g>';
            else s += Iso.box(6, 1.2, 0, 2.8, 2.8, 1.6, { cls: 'ghost' });
            s += Iso.pill(2, 2.6, 1.6, f[3], 'acc', 52);
            if (f[4]) s += Iso.pill(7.4, 2.6, 1.6, f[4], f[1] === 'ls' ? 'on' : 'acc', 52);
            if (st.fk === 4) s += Iso.pill(7.4, 4.9, 0, 'notes.txt  photo.png  todo.md', 'soft', 0);
            paint(api, Iso.svg(s, 30));
            api.refresh();
          };
          const step = () => { st.fk = (st.fk + 1) % F.length; draw(); if (st.fk === 3) api.toast('exec: same PID, brand-new program'); };
          const o = api.overlay(`<button class="sbtn pri" id="s">Step ▸</button><button class="sbtn" id="p">▶ Play</button><button class="sbtn" id="r">Reset</button>`, 'bottom');
          o.querySelector('#s').onclick = () => { t.clear(); step(); };
          o.querySelector('#p').onclick = () => { t.clear(); st.fk = 0; draw(); const go = () => { step(); if (st.fk < F.length - 1) t.after(1400, go); }; t.after(900, go); };
          o.querySelector('#r').onclick = () => { t.clear(); st.fk = 0; draw(); };
          draw();
        },
        code: st => ({ title: 'How a shell runs a command (C)', lines: ['<span class="c">// inside bash, after you type "ls"</span>', 'pid_t pid = <span class="k">fork</span>();', '<span class="k">if</span> (pid == <span class="n">0</span>) {', '    <span class="c">// child: become ls</span>', '    <span class="k">execvp</span>(<span class="s">"ls"</span>, args);', '} <span class="k">else</span> {', '    <span class="c">// parent: wait for the child</span>', '    <span class="k">waitpid</span>(pid, &status, <span class="n">0</span>);', '}'],
          hl: [[0], [1], [2, 5], [4, 7], [7], [7, 8]][st.fk] }),
        panel: st => ({ title: 'Process table', rows: [{ k: 'PID 1301', sub: 'parent', v: 'bash' }, { k: 'PID 1302', sub: 'child', v: st.fk === 0 || st.fk === 5 ? '—' : st.fk >= 3 ? 'ls' : 'bash', hl: st.fk >= 1 && st.fk <= 4 }],
          foot: 'Copying a whole process sounds slow, but the OS cheats with <b>copy-on-write</b>: parent and child share memory pages until one of them writes to a page.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Threads share memory', tag: 'Play',
        body: `<p>A process can run several <b>threads</b>: workers that run at the same time on different cores. Each thread has its own registers and stack, but they <b>share</b> the process's heap and globals.</p>
               <p>Click a worker to bump its counter. Then switch to separate processes and compare.</p>`,
        note: ['Why threads?', 'A browser tab can decode video on one thread while you scroll on another. Sharing memory makes it fast to pass work around.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(32); const n = st.thr;
            let s = Iso.box(-.4, -.4, -.4, 12.8, 8, .4, { cls: 'board' });
            if (!st.asProc) {
              s += Iso.box(.2, .2, 0, 12, 7.2, .25, { cls: 'board', extra: Iso.textL(6.2, 7.4, .12, 'ONE PROCESS', '', 9) });
              s += Iso.box(4.4, 1, .25, 3.6, 2, 1, { cls: 'on', extra: Iso.textL(6.2, 3, .75, 'counter = ' + st.ctr[0], '', 12) });
              for (let i = 0; i < n; i++) { const x = .9 + i * 2.85; s += Iso.line([[x + .8, 5, .27], [6.2, 3, .27]], 'wire live'); }
              for (let i = 0; i < n; i++) { const x = .9 + i * 2.85; s += `<g style="--tint:${TINTS[i]}">` + Iso.box(x, 4.8, .25, 1.6, 1.6, 1.3, { cls: 'tint click', id: 'w' + i, extra: Iso.textL(x + .8, 6.4, .65, 'T' + (i + 1), 'big', 14) }) + '</g>'; }
            } else {
              for (let i = 0; i < n; i++) {
                const x = .2 + i * 3.05;
                s += Iso.box(x, .2, 0, 2.8, 7.2, .25, { cls: 'board', extra: Iso.textL(x + 1.4, 7.4, .12, 'PROCESS ' + (i + 1), '', 8) });
                s += Iso.box(x + .4, 1, .25, 2, 2, 1, { cls: 'on', extra: Iso.textL(x + 1.4, 3, .75, String(st.ctr[i]), '', 13) });
                s += Iso.line([[x + 1.4, 5, .27], [x + 1.4, 3, .27]], 'wire live');
                s += `<g style="--tint:${TINTS[i]}">` + Iso.box(x + .6, 4.8, .25, 1.6, 1.6, 1.3, { cls: 'tint click', id: 'w' + i, extra: Iso.textL(x + 1.4, 6.4, .65, 'P' + (i + 1), 'big', 14) }) + '</g>';
              }
            }
            paint(api, Iso.svg(s, 30));
            api.refresh();
          };
          onClick(api, id => { if (id[0] !== 'w') return; const i = +id.slice(1); st.ctr[st.asProc ? i : 0]++; draw(); if (!st.asProc && st.ctr[0] === 3) api.toast('Every thread sees the same counter'); });
          const o = api.overlay(`<button class="sbtn" id="m">− worker</button><button class="sbtn" id="p">+ worker</button><button class="sbtn pri" id="tog"></button>`, 'bottom');
          const lab = () => o.querySelector('#tog').textContent = st.asProc ? 'Switch to: threads' : 'Switch to: separate processes';
          o.querySelector('#m').onclick = () => { st.thr = Math.max(1, st.thr - 1); draw(); };
          o.querySelector('#p').onclick = () => { st.thr = Math.min(4, st.thr + 1); draw(); };
          o.querySelector('#tog').onclick = () => { st.asProc = !st.asProc; st.ctr = [0, 0, 0, 0]; lab(); draw(); };
          lab(); draw();
        },
        code: st => ({ title: st.asProc ? 'Separate processes (C)' : 'Threads (C, pthreads)', lines: st.asProc
          ? ['<span class="k">int</span> counter = <span class="n">0</span>;', '', '<span class="k">if</span> (<span class="k">fork</span>() == <span class="n">0</span>) {', '    counter++;   <span class="c">// child changes ITS copy</span>', '}', '<span class="c">// parent still sees counter == 0</span>']
          : ['<span class="k">int</span> counter = <span class="n">0</span>;     <span class="c">// shared by all threads</span>', '', '<span class="k">void</span> *work(<span class="k">void</span> *arg) {', '    counter++;', '    <span class="k">return</span> NULL;', '}', 'pthread_create(&t1, NULL, work, NULL);', 'pthread_create(&t2, NULL, work, NULL);'], hl: st.asProc ? [3] : [3] }),
        panel: st => ({ title: st.asProc ? 'Separate processes' : 'One process, many threads', rows: [{ k: 'Workers', v: st.thr }, { k: 'Copies of counter', v: st.asProc ? st.thr : 1, hl: true }, { k: 'Values', v: st.asProc ? st.ctr.slice(0, st.thr).join(' · ') : st.ctr[0] }],
          foot: 'Sharing is powerful, but dangerous: what if two threads change the counter at the very same moment? Next step.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'A race condition', tag: 'Play',
        body: `<p><code>counter++</code> looks like one step, but the CPU does <b>three</b>: load the value into a register, add 1, store it back. If two threads interleave those steps, one update gets <b>lost</b>.</p>
               <p>Step the threads by hand: try T1 load, T2 load, then finish both. Or run 1000 loops each.</p>`,
        note: ['Real bugs', 'Race conditions are among the hardest bugs to find: they depend on timing, so they can vanish when you add a print statement to look for them.'],
        scene(api) { machineScene(api, 'race'); },
        code: st => { const m = st.race, i = Math.max(0, m.last), k = (m.pc[i] + m.progs[i].length - 1) % m.progs[i].length;
          return { title: 'counter++ is really three instructions', lines: ['<span class="c">// C</span>', 'counter++;', '', '<span class="c">; what the CPU actually runs</span>', '<span class="k">mov</span>  eax, [counter]   <span class="c">; load</span>', '<span class="k">add</span>  eax, <span class="n">1</span>           <span class="c">; add</span>', '<span class="k">mov</span>  [counter], eax   <span class="c">; store</span>'], hl: m.last < 0 ? [1] : [4 + k] }; },
        panel: st => racePanel(st.race),
      },
      // 6 ─────────────────────────────
      {
        title: 'Fixing it with a lock', tag: 'Play',
        body: `<p>The fix is a <b>mutex</b> (mutual exclusion lock). Only one thread can hold it. A thread that wants a held lock must <b>wait</b>.</p>
               <p>Wrap the three steps in lock/unlock, and the steps can no longer interleave. Try to break it: step T1 into the middle, then step T2.</p>`,
        note: ['How locks work', 'A lock is built on an <b>atomic</b> CPU instruction, like x86 <code>lock cmpxchg</code>, which reads and writes memory in one step that no other core can split.'],
        scene(api) { machineScene(api, 'mtx'); },
        code: () => ({ title: 'With a mutex (C, pthreads)', lines: ['pthread_mutex_t m;    <span class="c">// the lock</span>', '', '<span class="k">void</span> *work(<span class="k">void</span> *arg) {', '    <span class="k">for</span> (<span class="k">int</span> i = <span class="n">0</span>; i &lt; <span class="n">1000</span>; i++) {', '        pthread_mutex_lock(&m);', '        counter++;      <span class="c">// only one at a time</span>', '        pthread_mutex_unlock(&m);', '    }', '}'], hl: [4, 5, 6] }),
        panel: st => racePanel(st.mtx),
      },
      // 7 ─────────────────────────────
      {
        title: 'Deadlock', tag: 'Deep dive',
        body: `<p>Locks bring a new danger. Two threads each need locks <b>A</b> and <b>B</b> to move money between two accounts, but they grab them in opposite orders.</p>
               <p>Step T1 once, then T2 once. Each holds one lock and waits forever for the other: a <b>deadlock</b>. Then apply the fix.</p>`,
        note: ['The classic fix', 'Always take locks in the <b>same global order</b>. If everyone grabs A before B, a circle of waiting can\'t form.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const m = st.dl, stuck = !canRun(m, 0) && !canRun(m, 1);
            drawMachine(api, m, { noReg: true, noCounter: true, banner: stuck ? ['💀 DEADLOCK: both wait forever', 'dead'] : null });
            api.refresh();
          };
          const step = i => { const m = st.dl; const r = stepT(m, i); draw(); if (!canRun(m, 0) && !canRun(m, 1)) api.toast('Each thread holds what the other needs'); else if (r === 'blocked') api.toast(`T${i + 1} has to wait`); };
          const o = api.overlay(`<button class="sbtn pri" id="a">Step T1</button><button class="sbtn pri" id="b">Step T2</button><button class="sbtn" id="f"></button><button class="sbtn" id="r">Reset</button>`, 'bottom');
          const lab = () => o.querySelector('#f').textContent = st.dlFix ? 'Undo fix' : '🔧 Fix: same lock order';
          o.querySelector('#a').onclick = () => step(0);
          o.querySelector('#b').onclick = () => step(1);
          o.querySelector('#f').onclick = () => { st.dlFix = !st.dlFix; st.dl = newM(st.dlFix ? DL.good : DL.bad); lab(); draw(); };
          o.querySelector('#r').onclick = () => { st.dl = newM(st.dlFix ? DL.good : DL.bad); draw(); };
          lab(); draw();
        },
        code: st => ({ title: st.dlFix ? 'Fixed: same order everywhere' : 'Opposite lock order', lines: ['<span class="c">// thread 1: A → B</span>', 'lock(&A); lock(&B);', 'transfer(acct_a, acct_b);', 'unlock(&B); unlock(&A);', '', st.dlFix ? '<span class="c">// thread 2: also A → B</span>' : '<span class="c">// thread 2: B → A   (danger!)</span>', st.dlFix ? 'lock(&A); lock(&B);' : 'lock(&B); lock(&A);', 'transfer(acct_b, acct_a);'], hl: [1, 6] }),
        panel: st => { const m = st.dl, stuck = !canRun(m, 0) && !canRun(m, 1);
          return { title: 'Lock status', rows: [{ k: 'Lock A', v: m.locks.A != null ? 'T' + (m.locks.A + 1) : 'free' }, { k: 'Lock B', v: m.locks.B != null ? 'T' + (m.locks.B + 1) : 'free' }, { k: 'Transfers done', v: m.done[0] + m.done[1] }, { k: 'State', v: stuck ? 'DEADLOCK' : 'ok', hl: stuck }],
            foot: 'Deadlock needs a <b>cycle</b>: T1 waits for T2, which waits for T1. Databases detect such cycles and cancel one of the transactions.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Processes keep programs apart; threads let them work together. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'You open the same app twice. How many programs and processes?', o: ['2 programs, 1 process', '1 program, 2 processes', '1 program, 1 process', '2 programs, 2 processes'], a: 1, why: 'One file on disk, two running instances, each with its own PID and memory.' },
          { q: 'What do threads of the same process share?', o: ['Nothing', 'Their stacks', 'The heap and global variables', 'Their registers'], a: 2, why: 'Each thread has its own registers and stack; memory like the heap is shared.' },
          { q: 'Two threads each run <code>counter++</code> 1000 times with no lock. The final value can be…', o: ['Exactly 2000, always', 'Less than 2000', 'More than 2000', 'Always 1000'], a: 1, why: 'Interleaved load-add-store sequences lose updates.' },
        ],
        scene(api) {
          Iso.reset(32);
          let s = Iso.box(-.4, -.4, -.4, 12, 6, .4, { cls: 'board' });
          s += Iso.box(.2, .4, 0, 3, 4.8, .6, { cls: 'plain', extra: Iso.textL(1.7, 5.2, .3, 'program', '', 11) });
          [0, 1, 2].forEach(i => s += `<g style="--tint:${TINTS[i]}">` + Iso.box(5 + i * 2.2, 1 + i * .3, 0, 1.8, 1.8, 1.2 + i * .2, { cls: 'tint', extra: Iso.textL(5.9 + i * 2.2, 2.8 + i * .3, .6, 'PID ' + (1201 + i), '', 9) }) + '</g>');
          s += Iso.pill(1.7, 2.8, .6, 'one recipe', 'soft', 40);
          s += Iso.pill(8.2, 2.4, 1.6, 'many processes', 'acc', 50);
          api.svg(Iso.svg(s, 30));
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Process', sub: 'a running program', v: 'PID' }, { k: 'Memory layout', sub: 'code, data, heap, stack', v: '4 parts' }, { k: 'fork / exec', sub: 'copy, then replace', v: 'Unix' }, { k: 'Thread', sub: 'shares memory', v: 'fast' }, { k: 'Mutex', sub: 'one at a time', v: '🔒' }],
          foot: 'Next up: <b>scheduling</b>, how the OS decides which of all these gets the CPU next.' }),
      },
    ],
  }));

  function racePanel(m) {
    const exp = m.done[0] + m.done[1] + (m.progs[0].length === 3 ? 0 : 0);
    return { title: 'Did we lose anything?', rows: [{ k: 'Increments done', sub: 'loops completed', v: exp }, { k: 'counter', v: m.counter, hl: m.counter !== exp }, { k: 'Lost updates', v: Math.max(0, exp - m.counter), hl: exp - m.counter > 0 }],
      foot: m.progs[0].length === 3 ? 'A lost update happens when a thread stores a value it loaded <b>before</b> the other thread\'s store.' : 'With the lock, a thread in the middle of load-add-store can\'t be interrupted by the other one. Slower, but correct.' };
  }
  function machineScene(api, key) {
    const st = api.st, t = timers(api), fresh = () => { const p = key === 'race' ? OPS.race : OPS.mutex; return newM([p, p]); };
    const draw = (banner) => { drawMachine(api, st[key], { banner }); api.refresh(); };
    const step = i => {
      const m = st[key], before = m.counter, r = stepT(m, i);
      if (r === 'lost') { draw([`Lost update! Should be ${m.done[0] + m.done[1]}, is ${m.counter}`, 'dead']); api.toast('💥 One increment vanished'); }
      else if (r === 'blocked') { draw(); api.toast(`T${i + 1} waits: the lock is taken`); }
      else draw();
    };
    const o = api.overlay(`<button class="sbtn pri" id="a">Step T1</button><button class="sbtn pri" id="b">Step T2</button><button class="sbtn" id="many">⚡ Run 1000 loops each</button><button class="sbtn" id="r">Reset</button>`, 'bottom');
    o.querySelector('#a').onclick = () => { t.clear(); step(0); };
    o.querySelector('#b').onclick = () => { t.clear(); step(1); };
    o.querySelector('#r').onclick = () => { t.clear(); st[key] = fresh(); draw(); };
    o.querySelector('#many').onclick = () => {
      t.clear(); st[key] = fresh(); const m = st[key]; runMany(m, 1000);
      const ok = m.counter === 2000;
      draw([ok ? `✓ counter = ${m.counter}` : `counter = ${m.counter}, not 2000!`, ok ? 'okb' : 'dead']);
      api.toast(ok ? 'Exactly 2000, every time' : `${2000 - m.counter} updates lost`);
    };
    draw();
  }
})();
