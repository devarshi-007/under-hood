// Lesson · Processes
(() => {
  // ── shared OS-course kit (guarded: identical copy in each OS lesson, load order doesn't matter) ──
  window.OSKitA = window.OSKitA || (() => {
    const css = document.createElement('style');
    css.textContent = `
      svg .osa-t{fill:var(--ink);font:600 12px var(--sans)} svg .osa-b{fill:var(--ink);font:800 14px var(--sans)} svg .osa-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .osa-s{fill:var(--ink2);font:600 11px var(--mono)} svg .osa-m{fill:var(--ink);font:700 12px var(--mono)} svg .osa-w{fill:#fff;font:700 12px var(--mono)} svg .osa-wb{fill:#fff;font:800 13px var(--sans)}
      svg .osa-dk{fill:#2a1d00;font:700 12px var(--mono)}
      svg .osa-x{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .osa-x.alt{fill:var(--panel2)} svg .osa-x.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .osa-x.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.2} svg .osa-x.hot{fill:var(--on);stroke:var(--on)} svg .osa-x.bad{fill:var(--bad);stroke:var(--bad)}
      svg .osa-x.ink{fill:var(--ink);stroke:var(--ink)} svg .osa-x.teal{fill:var(--accent);stroke:var(--accent)} svg .osa-x.dash{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg .osa-x.ghost{fill:var(--panel2);stroke:var(--ink3);stroke-dasharray:4 3}
      svg [data-id]{cursor:pointer} svg [data-id]:hover .osa-x{stroke:var(--accent);stroke-width:2.5}
      svg .osa-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .osa-l.acc{stroke:var(--accent)} svg .osa-l.on{stroke:var(--on);stroke-width:3} svg .osa-l.bad{stroke:var(--bad);stroke-width:3}
      svg .osa-l.dash{stroke-dasharray:6 5} svg .osa-l.flow{stroke:var(--on);stroke-width:3.5;stroke-dasharray:9 6;animation:flow .5s linear infinite}
      svg .osa-blink{animation:blink 1.1s infinite} svg .osa-pop{animation:osapop .4s cubic-bezier(.2,1.6,.4,1);transform-box:fill-box;transform-origin:center}
      @keyframes osapop{from{transform:scale(.5);opacity:0}}
      svg .osa-dot{fill:var(--on);stroke:var(--ink);stroke-width:1.5} svg .osa-ar{fill:var(--ink3)} svg .osa-arA{fill:var(--accent)} svg .osa-arO{fill:var(--on)}
      svg .osa-tr{transition:transform .45s cubic-bezier(.3,1.2,.4,1)}`;
    document.head.appendChild(css);
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const mk = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="${c}"/></marker>`;
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>${mk('osa-a', 'osa-ar')}${mk('osa-aA', 'osa-arA')}${mk('osa-aO', 'osa-arO')}</defs>${s}</svg>`;
    const R = (x, y, w, h, cls = '', rx = 8, ex = '') => `<rect class="osa-x ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, cls = 'osa-t', a = 'start', ex = '') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, cls = '', ar = '') => `<line class="osa-l ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ar ? `marker-end="url(#osa-a${ar === 1 ? '' : ar})"` : ''}/>`;
    const KW = /^(int|char|void|return|if|else|while|for|struct|unsigned|long|const|static|pid_t|size_t|ssize_t|NULL|sizeof|break|switch|case|do|include|define|extern|bool|true|false|mov|add|sub|syscall|sysret|sysretq|call|ret|jmp|push|pop|cmp|xor|lea|hlt|cli|in|out|swapgs)$/;
    function hl(line, lang = 'c') {
      const re = lang === 'sh' ? /(#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|([A-Za-z_][\w.-]*)|(0x[0-9a-fA-F]+|\b\d+\b)/g
        : lang === 'asm' ? /(;.*$)|("(?:[^"\\]|\\.)*")|([A-Za-z_]\w*)|(0x[0-9a-fA-F]+|\b\d+\b)/g
        : /(\/\/.*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)')|([A-Za-z_]\w*)|(0x[0-9a-fA-F]+|\b\d+\b)/g;
      let out = '', last = 0, m;
      while ((m = re.exec(line))) {
        out += esc(line.slice(last, m.index));
        if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
        else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
        else if (m[3]) out += lang !== 'sh' && KW.test(m[3]) ? `<span class="k">${m[3]}</span>` : esc(m[3]);
        else out += `<span class="n">${m[4]}</span>`;
        last = re.lastIndex;
      }
      return out + esc(line.slice(last));
    }
    const code = (title, src, lang, hlI = []) => ({ title, lines: src.map(l => hl(l, lang)), hl: hlI });
    const PAL = ['#16867d', '#c97d06', '#4f6fd8', '#c43d70', '#7a5af5', '#3a8f47', '#c8602c', '#2492b0'];
    const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
    const timers = api => { const ts = []; const o = { after(ms, f) { ts.push(setTimeout(f, ms)); }, every(ms, f) { const h = setInterval(f, ms); ts.push(h); return h; }, clear() { ts.forEach(h => { clearTimeout(h); clearInterval(h); }); ts.length = 0; } }; api.onLeave(o.clear); return o; };
    // overlay helper: buttons [{id,label,pri}] or raw html; returns node, wires onclick via data-b
    const bar = (api, html, fn, pos = 'bottom') => { const o = api.overlay(html, pos); o.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) fn(b.dataset.b, b, o); }); return o; };
    const btn = (id, label, pri) => `<button class="sbtn ${pri ? 'pri' : ''}" data-b="${id}">${label}</button>`;
    return { esc, SVG, R, T, L, hl, code, PAL, onClick, timers, bar, btn };
  })();
  const { SVG, R, T, L, esc, code, PAL, onClick, timers, bar, btn } = window.OSKitA;
  const hex = n => '0x' + n.toString(16);

  // ───────── step 1 ─────────
  const PROGS = { vim: { path: '/usr/bin/vim', col: '#c43d70' }, python3: { path: '/usr/bin/python3', col: '#4f6fd8' } };

  // ───────── step 3: state machine ─────────
  const SN = { new: [70, 80, 'New'], ready: [260, 80, 'Ready'], running: [480, 80, 'Running'], blocked: [370, 260, 'Blocked'], zombie: [610, 260, 'Zombie'], gone: [610, 370, 'Reaped'] };
  const SE = [
    ['new', 'ready', 'admitted', 'fork() finished setting it up'],
    ['ready', 'running', 'scheduled', 'the scheduler picks it for a CPU'],
    ['running', 'ready', 'preempted', 'timer interrupt: its time slice is up'],
    ['running', 'blocked', 'waits for I/O', 'read() must wait for the disk'],
    ['blocked', 'ready', 'I/O done', 'disk interrupt wakes it up'],
    ['running', 'zombie', 'exit()', 'finished; exit status kept for the parent'],
    ['zombie', 'gone', 'parent wait()s', 'parent collects the status; PCB freed'],
  ];
  const STAT = { new: '–', ready: 'R', running: 'R', blocked: 'S', zombie: 'Z', gone: '–' };

  // ───────── step 5: mini shell ─────────
  const CMDS = { ls: ['/usr/bin/ls', 'notes.txt  photos  todo.md'], date: ['/usr/bin/date', 'Sat Dec  5 14:32:07 GMT 2026'], whoami: ['/usr/bin/whoami', 'ada'], 'echo hi': ['/usr/bin/echo', 'hi'] };
  const SHP = ['read the command line', 'fork(): the shell clones itself', 'child: execve() replaces bash with the program', 'parent: waitpid() sleeps until the child ends', 'the program runs and prints', 'child exits; it is a zombie for a moment', 'parent wakes, reaps the child, prints a prompt'];
  const SHL = [[1], [2], [4], [8], [4], [5], [8, 9]];

  // ───────── step 6: tree ─────────
  const freshTree = () => ({ nodes: { 1: { n: 'systemd', p: 0, s: 'S' }, 612: { n: 'NetworkManager', p: 1, s: 'S' }, 812: { n: 'sshd', p: 1, s: 'S' }, 400: { n: 'bash', p: 812, s: 'S' }, 500: { n: 'app', p: 400, s: 'S' }, 501: { n: 'app', p: 500, s: 'R' } }, msg: 'app (500) forked a child, app (501).', last: null });
  function pst(T, pid) {
    const n = T.nodes[pid], lab = `${n.n}(${pid})`, kids = Object.keys(T.nodes).filter(k => T.nodes[k].p === +pid).map(Number);
    if (!kids.length) return [lab];
    const pad = ' '.repeat(lab.length);
    if (kids.length === 1) { const sub = pst(T, kids[0]); return [lab + '───' + sub[0], ...sub.slice(1).map(l => pad + '   ' + l)]; }
    const out = [];
    kids.forEach((c, i) => { const sub = pst(T, c), last = i === kids.length - 1; out.push((i ? pad : lab) + (i === 0 ? '─┬─' : last ? ' └─' : ' ├─') + sub[0]); sub.slice(1).forEach(l => out.push(pad + (last ? '   ' : ' │ ') + l)); });
    return out;
  }

  // ───────── step 7: /proc ─────────
  const PROC = {
    status: { f: 'task_struct: state, pid, parent', c: ['Name:   bash', 'State:  S (sleeping)', 'Tgid:   4211', 'Pid:    4211', 'PPid:   4198', 'Uid:    1000    1000    1000    1000', 'Threads:        1', 'VmSize:     8640 kB', 'VmRSS:      5312 kB', 'voluntary_ctxt_switches:     312', 'nonvoluntary_ctxt_switches:  9'] },
    cmdline: { f: 'mm: the argv strings', c: ['$ tr "\\0" " " < /proc/4211/cmdline', 'bash --login'] },
    maps: { f: 'mm_struct: the address space', c: ['55d0c1a00000-55d0c1a2f000 r--p 00000000 103:02 1311  /usr/bin/bash', '55d0c1a2f000-55d0c1b0a000 r-xp 0002f000 103:02 1311  /usr/bin/bash', '55d0c2a4e000-55d0c2bd4000 rw-p 00000000 00:00 0     [heap]', '7f3c1a0d2000-7f3c1a0f6000 r--p 00000000 103:02 2210  /usr/lib/libc.so.6', '7f3c1a0f6000-7f3c1a26a000 r-xp 00024000 103:02 2210  /usr/lib/libc.so.6', '7ffc5a0e1000-7ffc5a102000 rw-p 00000000 00:00 0     [stack]', '7ffc5a1fe000-7ffc5a200000 r-xp 00000000 00:00 0     [vdso]'] },
    'fd/': { f: 'files_struct: open file table', c: ['$ ls -l /proc/4211/fd', 'lrwx------ 1 ada ada 64 Dec  5 14:30 0 -> /dev/pts/0', 'lrwx------ 1 ada ada 64 Dec  5 14:30 1 -> /dev/pts/0', 'lrwx------ 1 ada ada 64 Dec  5 14:30 2 -> /dev/pts/0', 'lrwx------ 1 ada ada 64 Dec  5 14:30 255 -> /dev/pts/0'] },
    cwd: { f: 'fs_struct: current directory', c: ['$ ls -l /proc/4211/cwd', 'lrwxrwxrwx 1 ada ada 0 Dec  5 14:30 cwd -> /home/ada'] },
    limits: { f: 'signal->rlim: resource limits', c: ['Limit                Soft Limit   Hard Limit   Units', 'Max cpu time         unlimited    unlimited    seconds', 'Max stack size       8388608      unlimited    bytes', 'Max processes        62461        62461        processes', 'Max open files       1024         524288       files'] },
  };

  Course.register({
    id: 'processes',
    state: () => ({ procs: [], nextPid: 4211, sel: null, cpu: 'A', pcb: { A: { rip: 0x401136, rsp: 0x7ffe1000, rax: 0 }, B: { rip: 0x5581a2c0, rsp: 0x7ffd8800, rax: 100 } }, live: { rip: 0x401136, rsp: 0x7ffe1000, rax: 0 }, sw: 0, swPh: null,
      ps: 'new', last: null, fk: 0, cow: null, cmd: 'ls', sh: -1, tree: freshTree(), pf: 'status' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Program vs process', tag: 'Concept',
        body: `<p>A <b>program</b> is a file on disk, like <code>/usr/bin/vim</code>. A <b>process</b> is a program <i>running</i>: it has a <b>PID</b>, its own <b>address space</b> (memory), its own <b>registers</b> and its own table of <b>open files</b>.</p>
               <p>Click a program several times. One file, many independent processes. Click a process to inspect it.</p>`,
        note: ['Recap', 'Remember the OS illusion: each process believes it has the CPU and memory to itself. The process is the unit the OS uses to make that illusion.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(30);
            let s = Iso.box(-0.6, -0.6, -0.4, 4, 7.2, 0.4, { cls: 'board' });
            s += Iso.box(0, 0, 0, 2.8, 6, 0.5, { cls: 'plain', extra: Iso.textL(1.4, 6, 0.25, 'DISK', '', 11) });
            ['vim', 'python3'].forEach((p, i) => s += `<g style="--tint:${PROGS[p].col}">` + Iso.box(0.4, 0.6 + i * 2.8, 0.5, 2, 2, 0.5, { cls: 'click tint', id: 'run-' + p, extra: Iso.textL(1.4, 2.6 + i * 2.8, 0.75, p, '', 11) }) + '</g>');
            s += Iso.box(5, -0.6, -0.4, 8.2, 7.2, 0.4, { cls: 'board' });
            s += Iso.pill(9.1, 3, 0, st.procs.length ? '' : 'RAM: no processes yet', 'soft');
            st.procs.forEach((p, i) => {
              const x = 5.5 + (i % 3) * 2.6, y = Math.floor(i / 3) * 3.3, sel = st.sel === p.pid;
              s += `<g style="--tint:${PROGS[p.prog].col}">` + Iso.box(x, y, 0, 2, 2.4, sel ? 1.6 : 1.1, { cls: 'click tint ' + (p.isNew ? 'pop' : ''), id: 'p' + p.pid, extra: Iso.textL(x + 1, y + 2.4, (sel ? 1.6 : 1.1) / 2, p.prog, '', 10) }) + '</g>';
              s += Iso.pill(x + 1, y + 1.2, sel ? 1.6 : 1.1, 'PID ' + p.pid, sel ? 'on' : '', 26);
              p.isNew = false;
            });
            api.svg(Iso.svg(s, 30, 640, 420));
          };
          onClick(api, id => {
            if (id.startsWith('run-')) {
              if (st.procs.length >= 6) return api.toast('RAM board full: kill one first');
              const prog = id.slice(4), pid = st.nextPid++;
              st.procs.push({ pid, prog, isNew: true, rip: 0x401000 + Math.floor(Math.random() * 4000), heap: 200 + Math.floor(Math.random() * 3000), fds: 3 + Math.floor(Math.random() * 3) });
              st.sel = pid; if (st.procs.filter(p => p.prog === prog).length === 2) api.toast('Same program, <b>two</b> separate processes');
            } else st.sel = +id.slice(1);
            draw(); api.refresh();
          });
          bar(api, btn('kill', 'kill selected') + btn('clr', 'Clear all'), b => {
            if (b === 'kill' && st.sel) { st.procs = st.procs.filter(p => p.pid !== st.sel); st.sel = st.procs.length ? st.procs[st.procs.length - 1].pid : null; }
            if (b === 'clr') { st.procs = []; st.sel = null; }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('$ ps -o pid,ppid,stat,rss,cmd', ['    PID    PPID STAT   RSS CMD', ...st.procs.map(p => `   ${p.pid}    4198 S    ${String(p.heap + 4000).padStart(5, ' ')} ${PROGS[p.prog].path}`)], 'sh', st.sel ? [1 + st.procs.findIndex(p => p.pid === st.sel)] : []),
        panel: st => { const p = st.procs.find(q => q.pid === st.sel); return p ? { title: `${p.prog} · PID ${p.pid}`, rows: [{ k: 'Program file', v: PROGS[p.prog].path }, { k: 'PID', v: p.pid, hl: true }, { k: 'Parent (PPID)', sub: 'your shell', v: 4198 }, { k: 'Registers', sub: 'saved rip', v: hex(p.rip) }, { k: 'Heap', v: p.heap + ' KB' }, { k: 'Open files', v: p.fds }], foot: 'Two vims have the same code but different memory, registers and files.' }
          : { title: 'No process selected', rows: [{ k: 'Processes', v: st.procs.length }], foot: 'Click vim or python3 on the disk to start one.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'The PCB', tag: 'Concept',
        body: `<p>For each process the kernel keeps a record, the <b>process control block</b> (PCB). In Linux it's <code>struct task_struct</code>: state, PID, parent, memory map, open files, and a slot for <b>saved registers</b>.</p>
               <p>Run process A, then press <b>context switch</b>: the CPU registers are saved into A's PCB and B's are loaded. That's how processes take turns.</p>`,
        note: ['How often?', 'A busy Linux desktop does thousands of context switches per second. <code>vmstat 1</code> shows them in the <code>cs</code> column.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const ph = st.swPh;
            let o = '';
            const pcb = (k, x) => {
              const run = st.cpu === k && !ph, p = st.pcb[k], col = k === 'A' ? PAL[0] : PAL[2];
              o += R(x, 40, 200, 230, run ? 'on' : '', 12) + `<rect x="${x + 14}" y="54" width="14" height="14" rx="4" fill="${col}"/>` + T(x + 36, 66, `task_struct · ${k === 'A' ? 'vim 4211' : 'python3 4212'}`, 'osa-b', 'start', 'style="font-size:12.5px"');
              [['state', run ? 'R (running)' : 'R (ready)'], ['pid', k === 'A' ? 4211 : 4212], ['mm', k === 'A' ? '→ vim’s memory' : '→ python’s memory'], ['files', '→ fd table']].forEach(([f, v], i) => o += T(x + 14, 92 + i * 20, f, 'osa-s') + T(x + 186, 92 + i * 20, esc(String(v)), 'osa-m', 'end', 'style="font-size:11px"'));
              o += T(x + 14, 182, 'thread (saved registers):', 'osa-s');
              const saving = ph && ((ph.n === 'save' && k === ph.from) || (ph.n === 'load' && k === ph.to));
              ['rip', 'rsp', 'rax'].forEach((r, i) => o += R(x + 14, 190 + i * 25, 172, 21, saving ? 'hot' : run ? 'ghost' : 'alt', 5) + T(x + 22, 205 + i * 25, r, saving ? 'osa-dk' : 'osa-s') + T(x + 178, 205 + i * 25, run ? '(live in CPU)' : hex(p[r]), saving ? 'osa-dk' : 'osa-m', 'end', 'style="font-size:11px"'));
            };
            pcb('A', 20); pcb('B', 480);
            // CPU
            o += R(250, 110, 200, 160, 'ink', 14) + T(350, 136, 'CPU · registers', 'osa-wb', 'middle');
            ['rip', 'rsp', 'rax'].forEach((r, i) => o += R(266, 150 + i * 36, 168, 28, ph ? 'hot' : 'teal', 6) + T(276, 169 + i * 36, r, ph ? 'osa-dk' : 'osa-w') + T(424, 169 + i * 36, ph && ph.n === 'save' ? '…' : hex(st.live[r]), ph ? 'osa-dk' : 'osa-w', 'end'));
            o += T(350, 96, ph ? (ph.n === 'save' ? `saving registers into ${ph.from}'s PCB` : `loading ${ph.to}'s registers`) : `running: ${st.cpu === 'A' ? 'vim (A)' : 'python3 (B)'}`, 'osa-b', 'middle');
            if (ph) o += ph.n === 'save' ? L(ph.from === 'A' ? 250 : 450, 200, ph.from === 'A' ? 222 : 478, 220, 'flow', 'O') : L(ph.to === 'A' ? 222 : 478, 220, ph.to === 'A' ? 250 : 450, 200, 'flow', 'O');
            o += T(350, 310, `context switches: ${st.sw}`, 'osa-m', 'middle');
            api.svg(SVG(700, 330, o));
          };
          tm.every(300, () => { if (st.swPh) return; st.live.rip += 4 + Math.floor(Math.random() * 6); st.live.rax += 1; draw(); });
          bar(api, btn('sw', '⇄ Context switch', true), () => {
            if (st.swPh) return;
            const from = st.cpu, to = from === 'A' ? 'B' : 'A';
            st.swPh = { n: 'save', from, to }; st.pcb[from] = { ...st.live }; draw(); api.refresh();
            tm.after(700, () => { st.swPh = { n: 'load', from, to }; st.live = { ...st.pcb[to] }; draw(); });
            tm.after(1400, () => { st.swPh = null; st.cpu = to; st.sw++; draw(); api.refresh(); });
          });
          draw();
        },
        code: st => code('include/linux/sched.h (heavily trimmed)', ['struct task_struct {', '    unsigned int        __state;  // R, S, D, Z...', '    pid_t               pid;', '    struct task_struct  *real_parent;', '    struct list_head    children;', '    struct mm_struct    *mm;      // address space', '    struct files_struct *files;   // open fds', '    struct thread_struct thread;  // saved regs', '    /* ...hundreds more fields */', '};'], 'c', st.swPh ? [7] : [1, 2]),
        panel: st => ({ title: 'Context switch', rows: [{ k: 'On the CPU', v: st.cpu === 'A' ? 'vim (4211)' : 'python3 (4212)', hl: true }, { k: 'Switches', v: st.sw }, { k: 'Phase', v: st.swPh ? st.swPh.n : 'running' }], foot: 'The switch itself is pure overhead: a few microseconds, plus colder caches afterwards.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Process states', tag: 'Play',
        body: `<p>A process moves between <b>states</b>. It's <b>ready</b> when it could run, <b>running</b> on a CPU, <b>blocked</b> while waiting (for the disk, the network, a key press), and a <b>zombie</b> after it exits, until its parent collects the exit status.</p>
               <p>Click the glowing arrows to drive one process through its life.</p>`,
        note: ['In ps', 'The <code>STAT</code> column: <b>R</b> running or ready, <b>S</b> sleeping (blocked), <b>D</b> uninterruptible disk wait, <b>T</b> stopped, <b>Z</b> zombie.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let o = '';
            SE.forEach(([a, b, lab], i) => {
              const [x1, y1] = SN[a], [x2, y2] = SN[b], ok = st.ps === a, back = a === 'running' && b === 'ready';
              const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, off = back ? -16 : (a === 'ready' && b === 'running') ? -16 : 0;
              const nx = -uy * off, ny = ux * off, sx = x1 + ux * 58 + nx, sy = y1 + uy * 30 + ny, ex = x2 - ux * 58 + nx, ey = y2 - uy * 30 + ny;
              const mx = (sx + ex) / 2 + nx * 1.6, my = (sy + ey) / 2 + ny * 1.6 + (back ? 6 : 0);
              o += `<g ${ok ? `data-id="e${i}"` : ''}>${L(sx, sy, ex, ey, ok ? 'flow' : st.last === i ? 'acc' : '', ok ? 'O' : 1)}`;
              const w = lab.length * 7 + 16;
              o += R(mx - w / 2, my - 11, w, 22, ok ? 'hot' : 'alt', 11, ok ? '' : 'style="opacity:.85"') + T(mx, my + 4, lab, ok ? 'osa-dk' : 'osa-s', 'middle', 'style="font-size:10.5px"') + '</g>';
            });
            Object.entries(SN).forEach(([k, [x, y, n]]) => {
              const cur = st.ps === k;
              o += R(x - 58, y - 28, 116, 56, cur ? 'teal osa-pop' : k === 'zombie' ? 'ghost' : '', 14) + T(x, y - 2, n, cur ? 'osa-wb' : 'osa-b', 'middle') + T(x, y + 16, STAT[k] === '–' ? '' : 'ps: ' + STAT[k], cur ? 'osa-w' : 'osa-s', 'middle');
            });
            o += T(30, 390, st.last !== null ? '→ ' + SE[st.last][3] : 'A new process is being created by fork().', 'osa-t');
            api.svg(SVG(700, 410, o));
          };
          onClick(api, id => { const i = +id.slice(1); st.last = i; st.ps = SE[i][1]; draw(); api.refresh(); if (st.ps === 'zombie') api.toast('Dead, but not gone: a <b>zombie</b>'); if (st.ps === 'gone') api.toast('Reaped. PID ' + 4300 + ' can be reused'); });
          bar(api, btn('rs', 'New process'), () => { st.ps = 'new'; st.last = null; draw(); api.refresh(); });
          draw();
        },
        code: st => code('What causes each move', ['pid = fork();             // New -> Ready', '/* scheduler picks it */  // Ready -> Running', '/* timer interrupt */     // Running -> Ready', 'read(fd, buf, n);         // Running -> Blocked', '/* disk interrupt */      // Blocked -> Ready', 'exit(0);                  // Running -> Zombie', 'waitpid(pid, &st, 0);     // (parent) Zombie -> gone'], 'c', st.last !== null ? [Math.min(6, st.last)] : [0]),
        panel: st => ({ title: 'PID 4300', rows: [{ k: 'State', v: SN[st.ps][2], hl: true }, { k: 'ps STAT', v: STAT[st.ps] }, { k: 'Can run now?', v: st.ps === 'ready' || st.ps === 'running' ? 'yes' : 'no' }, { k: 'Uses memory?', v: st.ps === 'zombie' ? 'only its PCB' : st.ps === 'gone' ? 'none' : 'yes' }] }),
      },
      // 4 ─────────────────────────────
      {
        title: 'fork(): clone yourself', tag: 'Play',
        body: `<p><code>fork()</code> creates a new process that is a near-exact copy of the caller. It returns <b>twice</b>: the child's PID in the parent, and 0 in the child.</p>
               <p>Copying all memory would be slow, so Linux uses <b>copy-on-write</b>: both share the same pages, marked read-only, and a page is copied only when someone writes to it. Fork, then write.</p>`,
        note: ['Why it\'s fast', 'Forking is fast because only the page tables are copied, not the data: a small process forks in a fraction of a millisecond, though one with many gigabytes can still take tens of milliseconds.'],
        scene(api) {
          const st = api.st;
          const VP = ['code', 'data: x', 'heap', 'stack'];
          const fresh = () => ({ forked: false, frames: [{ v: 'code', ref: 1, own: 'P' }, { v: 'x = 1', ref: 1, own: 'P' }, { v: 'heap', ref: 1, own: 'P' }, { v: 'stack', ref: 1, own: 'P' }], P: [0, 1, 2, 3], C: null, xP: 1, xC: 1, faults: 0, last: null, out: [] });
          if (!st.cow) st.cow = fresh();
          const draw = () => {
            const c = st.cow;
            let o = T(40, 28, 'PARENT · PID 4300', 'osa-b') + T(560, 28, c.forked ? 'CHILD · PID 4301' : '', 'osa-b');
            o += T(290, 28, 'PHYSICAL RAM', 'osa-s');
            VP.forEach((v, i) => {
              o += R(40, 44 + i * 56, 130, 44, 'alt', 8) + T(105, 71 + i * 56, v, 'osa-m', 'middle');
              if (c.C) o += R(530, 44 + i * 56, 130, 44, 'alt', 8) + T(595, 71 + i * 56, v, 'osa-m', 'middle');
            });
            c.frames.forEach((f, j) => {
              const y = 40 + j * 46, shared = f.ref > 1, hot = c.last === j;
              o += R(270, y, 160, 38, hot ? 'hot osa-pop' : shared ? 'on' : f.own === 'C' ? 'acc' : '', 8) + T(350, y + 18, f.v, hot ? 'osa-dk' : 'osa-m', 'middle') + T(350, y + 32, shared ? (j === 0 ? 'shared · read-only' : 'shared · COW, read-only') : f.own === 'P' ? 'parent only' : 'child only', hot ? 'osa-dk' : 'osa-s', 'middle', 'style="font-size:9.5px"');
            });
            c.P.forEach((fj, i) => o += L(170, 66 + i * 56, 270, 59 + fj * 46, 'acc'));
            if (c.C) c.C.forEach((fj, i) => o += L(530, 66 + i * 56, 430, 59 + fj * 46, 'on'));
            o += T(105, 290, `x = ${c.xP}`, 'osa-h', 'middle') + (c.C ? T(595, 290, `x = ${c.xC}`, 'osa-h', 'middle') : '');
            o += R(20, 320, 660, 70, 'ink', 8) + T(32, 342, '$ ./forky', 'osa-w', 'start', 'style="opacity:.7"');
            c.out.slice(-2).forEach((l, i) => o += T(32, 362 + i * 18, esc(l), 'osa-w'));
            api.svg(SVG(700, 400, o));
          };
          const write = who => {
            const c = st.cow; if (!c.forked && who === 'C') return api.toast('Fork first!');
            const tbl = c[who], fj = tbl[1], f = c.frames[fj], val = who === 'P' ? 3 : 2;
            if (f.ref > 1) { // COW fault: copy the page
              f.ref--; c.frames.push({ v: `x = ${val}`, ref: 1, own: who }); tbl[1] = c.frames.length - 1; c.faults++; c.last = c.frames.length - 1;
              api.toast('Page fault → kernel <b>copies</b> the page');
            } else { f.v = `x = ${val}`; c.last = fj; }
            if (who === 'P') c.xP = val; else c.xC = val;
            c.out.push(who === 'P' ? `parent: x = ${val}, my child is 4301` : `child:  x = ${val}`);
          };
          bar(api, btn('fork', 'fork()', true) + btn('wc', 'child: x = 2') + btn('wp', 'parent: x = 3') + btn('rs', 'Reset'), b => {
            const c = st.cow;
            if (b === 'fork') { if (c.forked) return api.toast('Already forked'); c.forked = true; c.C = c.P.slice(); c.frames.forEach(f => f.ref = 2); c.last = null; c.out.push('fork() returned 4301 in the parent, 0 in the child'); api.toast('Two processes, <b>zero</b> pages copied'); }
            if (b === 'wc') write('C'); if (b === 'wp') write('P'); if (b === 'rs') st.cow = fresh();
            draw(); api.refresh();
          });
          draw();
        },
        code: st => code('forky.c', ['int x = 1;', 'pid_t pid = fork();', 'if (pid == 0) {          // child', '    x = 2;               // COW fault: copy', '    printf("child:  x = %d\\n", x);', '} else {                 // parent: pid = 4301', '    x = 3;', '    printf("parent: x = %d\\n", x);', '}'], 'c', !st.cow || !st.cow.forked ? [0, 1] : st.cow.out.length && st.cow.out[st.cow.out.length - 1].startsWith('child') ? [3, 4] : st.cow.out.length && st.cow.out[st.cow.out.length - 1].startsWith('parent') ? [6, 7] : [1]),
        panel: st => { const c = st.cow || { frames: [], faults: 0 }; return { title: 'Copy-on-write', rows: [{ k: 'Physical pages', v: c.frames.length, hl: true }, { k: 'Shared pages', v: c.frames.filter(f => f.ref > 1).length }, { k: 'COW faults', v: c.faults }, { k: 'x in parent / child', v: c.forked ? `${c.xP} / ${c.xC}` : `${c.xP ?? 1} / –` }], foot: 'The code page is never copied: nobody writes to code.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'exec() and wait()', tag: 'Play',
        body: `<p>A clone is rarely the goal. The child usually calls <code>execve()</code>, which <b>replaces</b> its program with a new one: same PID, fresh memory. The parent calls <code>waitpid()</code> to sleep until the child finishes.</p>
               <p>That's exactly how your shell runs every command. Pick one and watch fork → exec → wait.</p>`,
        note: ['Why split fork and exec?', 'Between the two calls the child can rearrange its own file descriptors. That gap is how the shell implements <code>&gt; file</code> redirection and <code>|</code> pipes.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const k = st.sh, cmd = st.cmd, C = CMDS[cmd];
            let o = '';
            o += R(40, 40, 230, 150, k === 3 ? 'ghost' : k >= 0 && k !== 3 ? 'on' : '', 12) + T(56, 64, 'bash · PID 4198', 'osa-b');
            o += T(56, 88, k === 3 || k === 4 || k === 5 ? 'state: S (in waitpid)' : 'state: R', 'osa-s');
            o += R(56, 104, 198, 70, 'alt', 8) + T(68, 126, 'code: bash', 'osa-m') + T(68, 146, 'heap: shell vars', 'osa-m') + T(68, 166, 'fds: 0 1 2 → tty', 'osa-m');
            if (k >= 1 && k <= 5) {
              const ex = k >= 2, zomb = k === 5;
              o += L(270, 115, 400, 115, 'acc', 'A') + T(335, 105, 'fork()', 'osa-s', 'middle');
              o += R(400, 40, 260, 150, zomb ? 'ghost' : ex ? 'acc' : 'on', 12) + T(416, 64, `${zomb ? '<defunct>' : ex ? cmd.split(' ')[0] : 'bash (copy)'} · PID 4301`, 'osa-b');
              o += T(416, 88, zomb ? 'state: Z (zombie, exit 0)' : 'state: R', 'osa-s');
              if (!zomb) o += R(416, 104, 228, 70, ex ? 'hot osa-pop' : 'alt', 8) + T(428, 126, 'code: ' + (ex ? C[0] : 'bash'), ex ? 'osa-dk' : 'osa-m') + T(428, 146, 'heap: ' + (ex ? 'fresh, empty' : 'copy of shell vars'), ex ? 'osa-dk' : 'osa-m') + T(428, 166, 'fds: 0 1 2 → tty (kept)', ex ? 'osa-dk' : 'osa-m');
            }
            if (k === 3 || k === 4) o += T(155, 214, 'zzz… waiting for 4301', 'osa-s', 'middle');
            o += R(40, 236, 620, 92, 'ink', 10) + T(54, 260, '$ ' + esc(cmd), 'osa-w');
            if (k >= 4) o += T(54, 282, esc(C[1]), 'osa-w');
            if (k >= 6) o += T(54, 304, '$ ▌', 'osa-w');
            o += T(350, 360, k < 0 ? 'Pick a command below' : `${k + 1}/7  ${SHP[k]}`, 'osa-b', 'middle');
            api.svg(SVG(700, 380, o));
          };
          const run = cmd => { tm.clear(); st.cmd = cmd; st.sh = 0; draw(); api.refresh(); tm.every(1000, () => { if (st.sh < 6) { st.sh++; draw(); api.refresh(); } else tm.clear(); }); };
          bar(api, Object.keys(CMDS).map((c, i) => btn(c, '▶ ' + c, i === 0)).join(''), b => run(b));
          draw();
        },
        code: st => code('A minimal shell', ['for (;;) {', '    read_line(line, argv);       // "ls"', '    pid_t pid = fork();', '    if (pid == 0) {              // child', '        execvp(argv[0], argv);   // becomes ls', '        _exit(127);              // exec failed', '    }', '    int status;', '    waitpid(pid, &status, 0);    // parent sleeps', '    print_prompt();', '}'], 'c', st.sh >= 0 ? SHL[st.sh] : []),
        panel: st => ({ title: st.sh < 0 ? 'Shell' : SHP[st.sh], rows: [{ k: 'Parent', v: 'bash 4198' }, { k: 'Child PID', v: st.sh >= 1 && st.sh <= 5 ? 4301 : '–' }, { k: 'Child runs', v: st.sh >= 2 && st.sh <= 4 ? CMDS[st.cmd][0] : st.sh === 1 ? 'bash (copy)' : '–', hl: st.sh >= 2 && st.sh <= 4 }, { k: 'Parent state', v: st.sh >= 3 && st.sh <= 5 ? 'S (waiting)' : 'R' }], foot: 'execve() never returns on success: the code that called it is gone.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Zombies, orphans, pstree', tag: 'Play',
        body: `<p>Every process has a parent, so they form a <b>tree</b> rooted at PID 1. A child that exits before its parent calls <code>wait()</code> stays a <b>zombie</b>. A child whose parent dies first is an <b>orphan</b>, and is adopted by PID 1, which reaps it.</p>
               <p>Try both orders and watch the tree and <code>pstree</code>.</p>`,
        note: ['Zombie leaks', 'A zombie holds no memory, just its PID and exit status. But a buggy parent that never waits can pile up thousands of them and exhaust the PID space.'],
        scene(api) {
          const st = api.st;
          const POS = { 1: [350, 34], 612: [160, 100], 812: [520, 100], 400: [520, 166], 500: [520, 232], 501: [520, 298] };
          const draw = () => {
            const T0 = st.tree, N = T0.nodes;
            let o = '';
            Object.entries(N).forEach(([pid, n]) => { if (!n.p || !N[n.p]) return; let [x1, y1] = POS[n.p], [x2, y2] = POS[pid]; if (n.p === 1 && +pid === 501) [x2, y2] = [350, 298]; o += L(x1, y1 + 20, x2, y2 - 20, n.p === 1 && (+pid === 501) ? 'on' : ''); });
            Object.entries(N).forEach(([pid, n]) => {
              let [x, y] = POS[pid]; if (+pid === 501 && n.p === 1) [x, y] = [350, 298];
              const z = n.s === 'Z', me = +pid === 500 || +pid === 501;
              o += R(x - 80, y - 20, 160, 40, z ? 'ghost' : st.tree.last === +pid ? 'hot' : me ? 'acc' : '', 10) + T(x, y - 2, `${n.n}${z ? ' <defunct>' : ''}`, st.tree.last === +pid ? 'osa-dk' : 'osa-b', 'middle', 'style="font-size:12.5px"') + T(x, y + 13, `PID ${pid} · ${n.s}`, st.tree.last === +pid ? 'osa-dk' : 'osa-s', 'middle');
            });
            const tl = pst(T0, 1); o += R(20, 356, 660, 26 + tl.length * 17, 'ink', 8) + T(32, 374, '$ pstree -p', 'osa-w', 'start', 'style="opacity:.7;font-size:10.5px"'); tl.forEach((l, i) => o += T(32, 394 + i * 17, esc(l), 'osa-w', 'start', 'style="font-size:11px;white-space:pre"'));
            o += T(30, 342, T0.msg, 'osa-b');
            api.svg(SVG(700, 450, o));
          };
          const reap = (T0, pid, by) => { delete T0.nodes[pid]; T0.msg += ` ${by} reaped it.`; };
          bar(api, btn('cx', 'child exits', true) + btn('pw', 'parent calls wait()') + btn('px', 'parent exits') + btn('rs', 'Reset'), b => {
            const T0 = st.tree, N = T0.nodes, c = N[501], p = N[500];
            if (b === 'rs') st.tree = freshTree();
            else if (b === 'cx') {
              if (!c || c.s === 'Z') T0.msg = 'There is no running child.';
              else if (p && p.s === 'W') { c.s = 'Z'; T0.msg = 'Child exited; the waiting parent wakes up.'; reap(T0, 501, 'The parent'); p.s = 'S'; T0.last = 500; }
              else if (c.p === 1) { c.s = 'Z'; T0.msg = 'The orphan exited.'; reap(T0, 501, 'systemd (PID 1)'); T0.last = 1; }
              else { c.s = 'Z'; T0.last = 501; T0.msg = 'Child exited, parent hasn’t waited: ZOMBIE.'; api.toast('A <b>zombie</b> appears'); }
            } else if (b === 'pw') {
              if (!p) T0.msg = 'The parent is gone.';
              else if (!c) T0.msg = 'wait() returns -1: ECHILD (no children).';
              else if (c.s === 'Z') { T0.msg = 'wait() returns 501, status 0.'; reap(T0, 501, 'The parent'); T0.last = 500; }
              else { p.s = 'W'; T0.msg = 'Parent blocks in wait() until the child exits.'; T0.last = 500; }
            } else if (b === 'px') {
              if (!p) T0.msg = 'The parent is already gone.';
              else { delete N[500]; T0.msg = 'Parent exited (bash reaped it).'; if (c) { c.p = 1; T0.last = 501; if (c.s === 'Z') { reap(T0, 501, 'Adopted by PID 1, which'); T0.last = 1; } else { T0.msg += ' The child is an ORPHAN, adopted by PID 1.'; api.toast('Orphan adopted by <b>systemd</b>'); } } }
            }
            Object.values(st.tree.nodes).forEach(n => { if (n.s === 'W') n.s = 'S'; });
            if (b === 'pw' && st.tree.nodes[500] && st.tree.nodes[501] && st.tree.nodes[501].s !== 'Z' && T0.msg.startsWith('Parent blocks')) st.tree.nodes[500].s = 'W';
            draw(); api.refresh();
          });
          draw();
        },
        code: st => { const N = st.tree.nodes, ps = [500, 501].filter(p => N[p]).map(p => `${String(p).padStart(5, ' ')} ${String(N[p].p).padStart(5, ' ')} ${N[p].s === 'W' ? 'S' : N[p].s}    ${N[p].s === 'Z' ? '[app] <defunct>' : './app'}`);
          return { title: '$ ps -o pid,ppid,stat,cmd', lines: ['  PID  PPID STAT CMD', ...ps.map(esc), '', '<span class="c"># Z = zombie; PPID 1 = adopted</span>'], hl: [1 + ps.findIndex(l => l.includes('defunct'))].filter(i => i > 0) }; },
        panel: st => { const N = st.tree.nodes; return { title: 'app (500) and its child', rows: [{ k: 'Parent 500', v: N[500] ? (N[500].s === 'W' ? 'waiting' : 'alive') : 'exited' }, { k: 'Child 501', v: N[501] ? (N[501].s === 'Z' ? 'ZOMBIE' : 'alive') : 'reaped', hl: N[501] && N[501].s === 'Z' }, { k: 'Child’s parent', v: N[501] ? (N[501].p === 1 ? 'systemd (adopted)' : 'app 500') : '–' }], foot: 'A zombie can’t be killed, even with <code>kill -9</code>: it is already dead. Only its parent’s wait() removes it.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Inside /proc/&lt;pid&gt;', tag: 'Deep dive',
        body: `<p>Linux exposes each PCB as files under <b><code>/proc/&lt;pid&gt;/</code></b>. They are not on any disk: the kernel generates the text when you read them, straight from <code>task_struct</code> and friends.</p>
               <p>Browse the real files for a bash process (PID 4211). <code>ps</code>, <code>top</code> and <code>lsof</code> are just programs that read these.</p>`,
        note: ['Try it', '<code>cat /proc/self/status</code>: <code>self</code> always points at whichever process is reading, here <code>cat</code> itself.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const P = PROC[st.pf];
            let o = T(24, 26, '/proc/4211/', 'osa-b');
            Object.keys(PROC).forEach((f, i) => o += `<g data-id="${f}">${R(24, 38 + i * 38, 120, 32, f === st.pf ? 'teal' : '', 7)}${T(36, 59 + i * 38, f, f === st.pf ? 'osa-wb' : 'osa-m')}</g>`);
            o += L(146, 54 + Object.keys(PROC).indexOf(st.pf) * 38, 176, 54, 'on', 'O');
            o += R(180, 38, 500, 36, 'hot', 7) + T(194, 61, 'kernel generates it from → ' + P.f, 'osa-dk');
            o += R(180, 86, 500, 300, 'ink', 10) + T(194, 110, `$ cat /proc/4211/${st.pf}`, 'osa-w', 'start', 'style="opacity:.7"');
            P.c.forEach((l, i) => o += T(194, 134 + i * 21, esc(l), 'osa-w', 'start', `style="font-size:${st.pf === 'maps' ? 9 : 11}px;white-space:pre"`));
            api.svg(SVG(700, 400, o));
          };
          onClick(api, id => { st.pf = id; draw(); api.refresh(); });
          draw();
        },
        code: st => code('Same data, through tools', ['$ ps -o pid,ppid,stat,rss -p 4211   # reads status', '$ pmap 4211                         # reads maps', '$ lsof -p 4211                      # reads fd/', '$ pwdx 4211                         # reads cwd', '$ prlimit -p 4211                   # reads limits', '$ cat /proc/4211/cmdline | tr "\\0" " "'], 'sh', [{ status: [0], maps: [1], 'fd/': [2], cwd: [3], limits: [4], cmdline: [5] }[st.pf]]),
        panel: st => ({ title: '/proc/4211/' + st.pf, rows: [{ k: 'Comes from', v: PROC[st.pf].f.split(':')[0], hl: true }, { k: 'Stored on disk?', v: 'no, generated' }, { k: 'Size in ls -l', v: '0 bytes' }], foot: '<code>/proc</code> is a pseudo file system (procfs): files are an API.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>A process is a running program plus its PCB: PID, memory, registers, files. <code>fork</code> clones, <code>exec</code> transforms, <code>wait</code> reaps. Next: <b>threads</b>, several flows of execution inside one process. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What does fork() return in the child?', o: ['The parent’s PID', '0', '-1', 'The child’s own PID'], a: 1, why: 'The parent gets the child’s PID; the child gets 0.' },
          { q: 'After fork(), when is a memory page actually copied?', o: ['Immediately, all pages', 'Never', 'When either process first writes to it', 'When the child calls exec()'], a: 2, why: 'Copy-on-write: a write to a shared page faults and the kernel copies it.' },
          { q: 'A child exits but the parent never calls wait(). The child is…', o: ['An orphan', 'A zombie', 'Running', 'Adopted by bash'], a: 1, why: 'It stays a zombie until reaped. Orphans are children whose parent died first.' },
        ],
        scene(api) {
          const draw = k => {
            Iso.reset(32); let s = Iso.box(-0.5, -0.5, -0.4, 9.6, 3, 0.4, { cls: 'board' });
            [['fork', 'clone'], ['exec', 'transform'], ['wait', 'reap']].forEach(([n, d], i) => {
              s += Iso.box(i * 3.2, 0, 0, 2.4, 2, k === i ? 1.6 : 1, { cls: 'click ' + (k === i ? 'on' : ''), id: i, extra: Iso.textL(i * 3.2 + 1.2, 2, (k === i ? 1.6 : 1) / 2, n + '()', '', 13) });
              if (k === i) s += Iso.pill(i * 3.2 + 1.2, 1, 1.6, d, 'acc', 40);
            });
            api.svg(Iso.svg(s));
          };
          onClick(api, id => draw(+id));
          draw(-1);
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Process', sub: 'PID, memory, registers, fds', v: 'running program' }, { k: 'PCB', sub: 'task_struct', v: 'kernel record' }, { k: 'States', sub: 'R · S · D · Z', v: 'ps STAT' }, { k: 'fork', sub: 'copy-on-write', v: 'returns twice' }, { k: 'exec + wait', sub: 'how shells run commands', v: 'same PID' }],
          foot: 'Next up: <b>threads</b>.' }),
      },
    ],
  });
})();
