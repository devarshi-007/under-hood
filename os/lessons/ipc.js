// OS course · Pipes, Signals & Sockets
(() => {
  if (!document.getElementById('ip-css')) {
    const css = document.createElement('style'); css.id = 'ip-css';
    css.textContent = `svg .ip-t{fill:var(--ink);font:600 12px var(--sans)} svg .ip-b{fill:var(--ink);font:800 14px var(--sans)} svg .ip-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .ip-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ip-m{fill:var(--ink);font:700 12px var(--mono)} svg .ip-w{fill:#fff;font:700 12px var(--mono)} svg .ip-wb{fill:#fff;font:800 14px var(--sans)}
      svg .ip-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ip-r.alt{fill:var(--panel2)} svg .ip-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .ip-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .ip-r.full{fill:var(--accent);stroke:var(--accent)} svg .ip-r.hot{fill:var(--on);stroke:var(--on)}
      svg .ip-r.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg .ip-r.badf{fill:var(--bad);stroke:var(--bad)} svg .ip-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .ip-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg .ip-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .ip-l.acc{stroke:var(--accent);stroke-width:2.5} svg .ip-l.on{stroke:var(--on);stroke-width:2.5} svg .ip-l.thin{stroke-width:1;stroke:var(--line)}
      svg .ip-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:ip-flow .5s linear infinite}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover .ip-r{stroke:var(--accent);stroke-width:2.5} @keyframes ip-flow{to{stroke-dashoffset:-14}}`;
    document.head.appendChild(css);
  }
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
    <marker id="ip-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
    <marker id="ip-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
    <marker id="ip-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
  const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="ip-r ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
  const T = (x, y, s, c = 'ip-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
  const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="ip-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const K = s => `<span class="k">${s}</span>`, C = s => `<span class="c">${s}</span>`, N = s => `<span class="n">${s}</span>`, S = s => `<span class="s">${s}</span>`;

  // ---------- step 1: building a pipeline ----------
  const PIPE_STEPS = [
    ['shell has fds 0, 1, 2 → the terminal', 0],
    ['pipe(fds): fd 3 = read end, fd 4 = write end', 1],
    ['fork(): child 101 gets a copy of the fd table', 2],
    ['child 101: dup2(4, 1): stdout → pipe', 4],
    ['child 101: close(3); close(4)', 5],
    ['child 101: execvp("ls"): fds survive exec', 6],
    ['fork(): child 102', 8],
    ['child 102: dup2(3, 0): stdin ← pipe', 10],
    ['child 102: close(3); close(4)', 11],
    ['child 102: execvp("grep")', 12],
    ['shell: close(3); close(4); wait for both', 14],
    ['data flows: ls → pipe → grep → terminal', 15],
  ];
  function fdTables(k) {
    const tty = 'tty', P = { sh: { 0: tty, 1: tty, 2: tty } };
    if (k >= 1) Object.assign(P.sh, { 3: 'pipe R', 4: 'pipe W' });
    if (k >= 2) P.c1 = { ...P.sh, name: 'sh' };
    if (k >= 3) P.c1[1] = 'pipe W';
    if (k >= 4) { delete P.c1[3]; delete P.c1[4]; }
    if (k >= 5) P.c1.name = 'ls';
    if (k >= 6) P.c2 = { 0: tty, 1: tty, 2: tty, 3: 'pipe R', 4: 'pipe W', name: 'sh' };
    if (k >= 7) P.c2[0] = 'pipe R';
    if (k >= 8) { delete P.c2[3]; delete P.c2[4]; }
    if (k >= 9) P.c2.name = 'grep';
    if (k >= 10) { delete P.sh[3]; delete P.sh[4]; }
    return P;
  }
  const FILES = ['a.txt', 'b.c', 'notes.txt', 'main.c', 'todo.txt', 'Makefile'];

  // ---------- step 3: signals ----------
  const SIGS = [['SIGINT', 2, 'Ctrl-C', 'term', true], ['SIGTERM', 15, 'kill PID', 'term', true], ['SIGKILL', 9, 'kill -9', 'term', false], ['SIGTSTP', 20, 'Ctrl-Z', 'stop', true], ['SIGCONT', 18, 'fg / bg', 'cont', true], ['SIGUSR1', 10, 'kill -USR1', 'term', true]];

  // ---------- step 6: fd tables ----------
  const FD0 = () => ({ procs: [{ pid: 100, fds: [0, 0, 0] }], ofs: [{ id: 0, obj: 'tty', off: 0, refs: 3, fl: 'O_RDWR' }], nid: 1, sel: [0, 2], last: '' });
  const OBJ = { tty: ['/dev/pts/0', 'terminal'], file: ['notes.txt', 'inode 47 · "Hello, world of fds!"'], pipe: ['pipe:[88231]', 'kernel buffer'], sock: ['socket:[90412]', 'TCP socket'] };
  const CONTENT = 'Hello, world of fds!';

  Course.register({
    id: 'ipc',
    state: () => ({ pk: 0, flow: 0, out: [], pb: { buf: 0, w: 6, r: 3, wc: false, rc: false, sent: 0, got: 0, ws: 'running', rs: 'running', note: '' },
      sg: { h: { SIGINT: false, SIGTERM: false, SIGUSR1: true }, ign: { SIGTERM: false }, state: 'running', n: 0, last: null, log: [], exit: null },
      sm: { mode: 'shm', text: 'hi from A', seen: '', q: [], got: [], copies: 0, race: null },
      sk: { last: null, layers: 0 }, fd: FD0() }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'ls | grep txt, built by hand', tag: 'Play',
        body: `<p>Recap: every process has a table of <b>file descriptors</b>; 0 is stdin, 1 is stdout, 2 is stderr. A <b>pipe</b> is a kernel buffer with a read end and a write end.</p>
               <p>The shell builds <code>ls | grep txt</code> from just four calls: <code>pipe</code>, <code>fork</code>, <code>dup2</code> and <code>exec</code>. Step through it.</p>`,
        note: ['The trick', '<code>ls</code> and <code>grep</code> have no idea they are in a pipeline. They just write to fd 1 and read from fd 0; the shell rewired those before calling exec.'],
        scene(api) {
          const st = api.st; let timer = null, flowT = null;
          const COL = { sh: [20, 'shell · pid 100'], c1: [245, 'pid 101'], c2: [470, 'pid 102'] };
          const draw = () => {
            const P = fdTables(st.pk);
            let s = T(345, 26, `${st.pk + 1}/12 · ${PIPE_STEPS[st.pk][0]}`, 'ip-b');
            Object.entries(COL).forEach(([k, [x, lab]]) => {
              const t = P[k];
              if (!t) { s += R(x, 44, 200, 196, 'ghost', 12) + T(x + 100, 146, k === 'sh' ? '' : 'not forked yet', 'ip-s'); return; }
              s += R(x, 44, 200, 196, '', 12) + R(x, 44, 200, 34, 'dark', 12) + T(x + 100, 66, `${lab} · ${t.name || 'sh'}`, 'ip-wb', 'middle', 'style="font-size:13px"');
              for (let fd = 0; fd < 5; fd++) {
                const y = 86 + fd * 30, v = t[fd], cls = !v ? 'alt' : v === 'tty' ? 'acc' : v === 'pipe W' ? 'hot' : 'on';
                s += T(x + 22, y + 18, fd, 'ip-m') + R(x + 40, y, 148, 24, cls, 6) + T(x + 114, y + 16, v || '—', v ? 'ip-m' : 'ip-s');
              }
            });
            // pipe and terminal
            const pd = st.pk >= 1;
            s += R(150, 262, 390, 46, pd ? 'alt' : 'ghost', 23) + T(345, 290, pd ? '' : 'no pipe yet', 'ip-s');
            if (pd) { s += T(172, 256, 'write end', 'ip-s', 'start') + T(518, 256, 'read end', 'ip-s', 'end'); st.flowBuf && st.flowBuf.forEach((f, i) => s += R(470 - i * 66, 272, 60, 26, 'hot', 6) + T(500 - i * 66, 289, esc(f), 'ip-m', 'middle', 'style="font-size:10px"')); }
            s += R(20, 324, 650, 64, 'dark', 10) + T(34, 344, 'terminal', 'ip-s', 'start', 'style="fill:#999"') + T(34, 372, '$ ls | grep txt   ' + st.out.join('  '), 'ip-w', 'start');
            api.svg(SVG(690, 398, s));
          };
          const flow = () => {
            clearInterval(flowT); st.out = []; st.flowBuf = []; let i = 0, tick = 0;
            flowT = setInterval(() => {
              tick++;
              if (tick % 3 === 1 && i < FILES.length) st.flowBuf.unshift(FILES[i++]);
              else if (tick % 3 === 0 && st.flowBuf.length) { const f = st.flowBuf.pop(); if (/txt/.test(f)) st.out.push(f); }
              if (i >= FILES.length && !st.flowBuf.length) { clearInterval(flowT); api.toast('grep printed only the <b>txt</b> lines'); }
              draw(); api.refresh();
            }, 260);
          };
          const go = d => { clearInterval(flowT); st.flowBuf = []; st.pk = Math.max(0, Math.min(11, st.pk + d)); if (st.pk < 11) st.out = []; if (st.pk === 11) flow(); draw(); api.refresh(); };
          const o = api.overlay(`<button class="sbtn" data-d="-1">◀ Back</button><button class="sbtn pri" data-d="1">Next ▶</button><button class="sbtn" data-a="auto">▶ Auto</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return; clearInterval(timer);
            if (b.dataset.d) go(+b.dataset.d);
            if (b.dataset.a === 'reset') { st.pk = 0; go(0); }
            if (b.dataset.a === 'auto') { st.pk = 0; go(0); timer = setInterval(() => { if (st.pk >= 11) return clearInterval(timer); go(1); }, 900); }
          });
          api.onLeave(() => { clearInterval(timer); clearInterval(flowT); });
          st.flowBuf = []; draw();
        },
        code: st => ({ title: 'The shell, in C', lines: [K('int') + ' fds[' + N('2') + '];', 'pipe(fds);              ' + C('// fds[0]=3 read, fds[1]=4 write'), K('if') + ' (fork() == ' + N('0') + ') {      ' + C('// child 1: ls'), '', '    dup2(fds[' + N('1') + '], ' + N('1') + ');', '    close(fds[' + N('0') + ']); close(fds[' + N('1') + ']);', '    execlp(' + S('"ls"') + ', ' + S('"ls"') + ', NULL);', '}', K('if') + ' (fork() == ' + N('0') + ') {      ' + C('// child 2: grep'), '', '    dup2(fds[' + N('0') + '], ' + N('0') + ');', '    close(fds[' + N('0') + ']); close(fds[' + N('1') + ']);', '    execlp(' + S('"grep"') + ', ' + S('"grep"') + ', ' + S('"txt"') + ', NULL);', '}', 'close(fds[' + N('0') + ']); close(fds[' + N('1') + ']); wait(NULL); wait(NULL);', C('// ls writes fd 1 → pipe → grep reads fd 0')], hl: [PIPE_STEPS[st.pk][1]] }),
        panel: st => { const P = fdTables(st.pk); return { title: 'Who holds the pipe?', rows: [{ k: 'Write end open in', v: Object.entries(P).filter(([, t]) => Object.values(t).includes('pipe W')).map(([k]) => ({ sh: 'shell', c1: '101', c2: '102' })[k]).join(', ') || '—' }, { k: 'Read end open in', v: Object.entries(P).filter(([, t]) => Object.values(t).includes('pipe R')).map(([k]) => ({ sh: 'shell', c1: '101', c2: '102' })[k]).join(', ') || '—' }, { k: 'grep output', v: st.out.length + ' lines', hl: st.pk === 11 }], foot: 'Why all the close() calls? grep only sees end-of-file when <b>every</b> write end is closed.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Backpressure', tag: 'Play',
        body: `<p>A Linux pipe holds <b>64 KiB</b> by default (16 pages). If the writer is faster, the buffer fills and <code>write()</code> <b>blocks</b> until the reader catches up. An empty pipe makes <code>read()</code> block.</p>
               <p>Play with both speeds, then close one end and see what the other side gets.</p>`,
        note: ['SIGPIPE', 'Writing to a pipe nobody can read raises <b>SIGPIPE</b>, which kills the writer by default. That\'s why <code>yes | head -1</code> stops instantly instead of running forever.'],
        scene(api) {
          const st = api.st, p = st.pb; let acc = [0, 0];
          const draw = () => {
            let s = '';
            s += R(20, 70, 140, 120, p.ws === 'blocked' ? 'on' : p.ws === 'killed' ? 'bad' : '', 12) + T(90, 98, 'writer', 'ip-b') + T(90, 120, 'yes', 'ip-m') + T(90, 146, p.ws === 'blocked' ? 'blocked in write()' : p.ws === 'killed' ? 'killed by SIGPIPE' : p.wc ? 'closed fd' : 'writing', 'ip-s') + T(90, 170, `sent ${p.sent} pages`, 'ip-s');
            s += R(530, 70, 140, 120, p.rs === 'blocked' ? 'on' : p.rs === 'eof' ? 'acc' : '', 12) + T(600, 98, 'reader', 'ip-b') + T(600, 120, 'head', 'ip-m') + T(600, 146, p.rs === 'blocked' ? 'blocked in read()' : p.rs === 'eof' ? 'read() = 0 → EOF' : p.rc ? 'closed fd' : 'reading', 'ip-s') + T(600, 170, `got ${p.got} pages`, 'ip-s');
            s += R(180, 100, 330, 60, 'alt', 30) + T(345, 90, `pipe buffer · ${p.buf * 4} / 64 KiB`, 'ip-s');
            for (let i = 0; i < 16; i++) s += R(194 + i * 19.2, 112, 16, 36, i >= 16 - p.buf ? 'hot' : '', 4);
            s += L(160, 130, 180, 130, p.ws === 'running' && !p.wc ? 'live' : '') + L(510, 130, 530, 130, p.rs === 'running' && !p.rc ? 'live' : '');
            s += T(345, 240, p.note || (p.buf >= 16 ? 'full: the writer sleeps until there is room' : p.buf === 0 ? 'empty: the reader sleeps until data arrives' : 'flowing'), 'ip-b', 'middle', /SIGPIPE/.test(p.note) ? 'style="fill:var(--bad)"' : '');
            api.svg(SVG(690, 280, s));
          };
          const tick = () => {
            acc[0] += p.w / 10; acc[1] += p.r / 10;
            if (!p.wc && p.ws !== 'killed') {
              if (p.rc) { p.ws = 'killed'; p.note = 'write() to a pipe with no reader → SIGPIPE'; }
              else while (acc[0] >= 1) { acc[0]--; if (p.buf < 16) { p.buf++; p.sent++; p.ws = 'running'; } else { p.ws = 'blocked'; acc[0] = 0; } }
            } else acc[0] = 0;
            if (!p.rc) while (acc[1] >= 1) { acc[1]--; if (p.buf > 0) { p.buf--; p.got++; p.rs = 'running'; } else { p.rs = p.wc || p.ws === 'killed' ? 'eof' : 'blocked'; acc[1] = 0; } }
            else acc[1] = 0;
            draw(); api.refresh();
          };
          const t = setInterval(tick, 100); api.onLeave(() => clearInterval(t));
          const o = api.overlay(`<span class="slider">writer <input type="range" min="0" max="20" value="${p.w}" data-s="w"></span><span class="slider">reader <input type="range" min="0" max="20" value="${p.r}" data-s="r"></span><button class="sbtn" data-a="cw">close W</button><button class="sbtn" data-a="cr">close R</button><button class="sbtn" data-a="reset">↺</button>`, 'bottom');
          o.addEventListener('input', e => { const k = e.target.dataset.s; if (k) p[k] = +e.target.value; });
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'cw') { p.wc = true; p.note = 'writer closed: reader drains the rest, then gets EOF'; }
            if (a === 'cr') { p.rc = true; p.note = 'reader gone…'; }
            if (a === 'reset') Object.assign(p, { buf: 0, wc: false, rc: false, sent: 0, got: 0, ws: 'running', rs: 'running', note: '' });
          });
          draw();
        },
        code: st => ({ title: 'Both sides', lines: [C('// writer'), K('while') + ' (' + N('1') + ') {', '    n = write(fd, page, ' + N('4096') + ');  ' + C('// blocks if full'), '    ' + K('if') + ' (n &lt; ' + N('0') + ' &amp;&amp; errno == EPIPE) ' + K('break') + ';', '}', C('// reader'), K('while') + ' ((n = read(fd, buf, ' + N('4096') + ')) > ' + N('0') + ')', '    consume(buf, n);           ' + C('// blocks if empty'), C('// n == 0 → every writer closed: EOF')], hl: st.pb.ws === 'killed' ? [3] : st.pb.rs === 'eof' ? [8] : st.pb.ws === 'blocked' ? [2] : st.pb.rs === 'blocked' ? [7] : [] }),
        panel: st => ({ title: 'Pipe', rows: [{ k: 'Buffered', v: st.pb.buf * 4 + ' KiB', hl: st.pb.buf >= 16 }, { k: 'Writer', v: st.pb.ws }, { k: 'Reader', v: st.pb.rs }], foot: '<code>fcntl(fd, F_SETPIPE_SZ, n)</code> can resize a pipe, up to <code>/proc/sys/fs/pipe-max-size</code> (1 MiB by default).' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Signals', tag: 'Play',
        body: `<p>A <b>signal</b> is a tiny asynchronous notification: just a number. The kernel delivers it and the process either runs the <b>default action</b> (often: die), <b>ignores</b> it, or runs a <b>handler</b> function you registered.</p>
               <p>Send signals to this program. Install handlers, then try to catch <b>SIGKILL</b>.</p>`,
        note: ['Uncatchable', '<b>SIGKILL</b> (9) and <b>SIGSTOP</b> (19) can\'t be caught or ignored, so an admin can always stop a runaway process. The shell reports death by signal N as exit status 128 + N: Ctrl-C gives 130.'],
        scene(api) {
          const st = api.st, g = st.sg; let raf = null, t0 = 0, fly = null;
          const disp = n => n === 'SIGKILL' ? 'default' : g.ign[n] ? 'ignore' : g.h[n] ? 'handler' : 'default';
          const draw = (f = -1) => {
            let s = '';
            s += R(20, 30, 300, 210, g.state === 'dead' ? 'bad' : g.state === 'stopped' ? 'on' : '', 14) + T(36, 54, 'pid 4242 · ./worker', 'ip-b', 'start');
            s += T(170, 110, g.state === 'dead' ? '✝' : g.state === 'stopped' ? '⏸' : (g.n % 4 === 0 ? '◐' : g.n % 4 === 1 ? '◓' : g.n % 4 === 2 ? '◑' : '◒'), 'ip-h', 'middle', 'style="font-size:44px"');
            s += T(170, 150, g.state === 'dead' ? `terminated by ${g.last}` : g.state === 'stopped' ? 'stopped (T state)' : `running · loop ${g.n}`, 'ip-m');
            if (g.exit != null) s += T(170, 172, `shell: echo $? → ${g.exit}`, 'ip-s');
            g.log.slice(-3).forEach((l, i) => s += T(36, 196 + i * 16, l, 'ip-s', 'start', 'style="fill:var(--accent)"'));
            // disposition table
            s += T(350, 34, 'signal disposition table (click to change)', 'ip-s', 'start');
            SIGS.forEach(([n, num, how, def, can], i) => {
              const y = 44 + i * 34, d = disp(n);
              s += `<g data-id="${n}">` + R(350, y, 320, 28, fly && fly.n === n ? 'on' : '', 6) + T(360, y + 18, `${num}`.padStart(2, ' '), 'ip-s', 'start') + T(384, y + 18, n, 'ip-m', 'start') + T(470, y + 18, how, 'ip-s', 'start') + R(574, y + 4, 88, 20, d === 'handler' ? 'full' : d === 'ignore' ? 'hot' : 'alt', 10) + T(618, y + 18, d === 'default' ? def : d, d === 'handler' ? 'ip-w' : 'ip-s', 'middle', 'style="font-size:10px"') + `</g>`;
            });
            if (fly && f >= 0) { const i = SIGS.findIndex(q => q[0] === fly.n), y0 = 58 + i * 34; const x = 350 - f * 200, y = y0 + (140 - y0) * f; s += `<circle cx="${x}" cy="${y}" r="14" style="fill:var(--on)"/>` + T(x, y + 4, fly.num, 'ip-m'); }
            s += T(345, 270, 'kernel delivers on the next return to user space', 'ip-s');
            api.svg(SVG(690, 284, s));
          };
          const deliver = (n) => {
            const [, num, , def] = SIGS.find(q => q[0] === n), d = disp(n);
            if (g.state === 'dead') return api.toast('Already dead. Press Restart.');
            if (n === 'SIGCONT') { if (g.state === 'stopped') { g.state = 'running'; } if (d === 'handler') g.log.push('handler: SIGCONT'); return; }
            if (d === 'ignore') { g.log.push(`${n} ignored`); return; }
            if (d === 'handler') { g.log.push(`handler ran: caught ${n} (${num})`); if (g.state === 'stopped' && n !== 'SIGKILL') g.log.push('(queued until SIGCONT)'); return; }
            if (def === 'stop') { g.state = 'stopped'; return; }
            g.state = 'dead'; g.last = n; g.exit = 128 + num;
          };
          const send = n => {
            cancelAnimationFrame(raf); fly = { n, num: SIGS.find(q => q[0] === n)[1] }; t0 = performance.now();
            const fr = () => { const f = Math.min(1, (performance.now() - t0) / 500); draw(f); if (f < 1) raf = requestAnimationFrame(fr); else { deliver(n); fly = null; draw(); api.refresh(); } };
            fr();
          };
          api.stage.addEventListener('click', e => {
            const el = e.target.closest('[data-id]'); if (!el) return; const n = el.dataset.id;
            if (n === 'SIGKILL') return api.toast('sigaction(SIGKILL, …) → <b>EINVAL</b>: not allowed');
            const d = disp(n);
            if (d === 'default') { g.h[n] = true; g.ign[n] = false; } else if (d === 'handler') { g.h[n] = false; g.ign[n] = true; } else { g.ign[n] = false; g.h[n] = false; }
            draw(); api.refresh();
          });
          const tk = setInterval(() => { if (g.state === 'running') { g.n++; if (!fly) draw(); } }, 300);
          const o = api.overlay(`<button class="sbtn pri" data-s="SIGINT">Ctrl-C</button><button class="sbtn" data-s="SIGTERM">kill</button><button class="sbtn" data-s="SIGKILL">kill -9</button><button class="sbtn" data-s="SIGTSTP">Ctrl-Z</button><button class="sbtn" data-s="SIGCONT">fg</button><button class="sbtn" data-s="SIGUSR1">USR1</button><button class="sbtn" data-a="rs">Restart</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) send(b.dataset.s); if (b.dataset.a) { Object.assign(g, { state: 'running', n: 0, last: null, log: [], exit: null }); draw(); api.refresh(); } });
          api.onLeave(() => { clearInterval(tk); cancelAnimationFrame(raf); });
          draw();
        },
        code: st => ({ title: 'Installing a handler', lines: [K('#include') + ' &lt;signal.h&gt;', K('static volatile sig_atomic_t') + ' got;', K('void') + ' on_int(' + K('int') + ' sig) { got = sig; }  ' + C('// keep it tiny'), '', K('struct') + ' sigaction sa = { .sa_handler = on_int };', 'sigaction(SIGINT, &amp;sa, NULL);', 'signal(SIGTERM, SIG_IGN);          ' + C('// ignore'), 'sigaction(SIGKILL, &amp;sa, NULL);    ' + C('// → -1 EINVAL'), '', '$ kill -TERM 4242;  kill -9 4242'], hl: st.sg.last === 'SIGKILL' ? [7, 9] : st.sg.log.length ? [2] : [5] }),
        panel: st => ({ title: 'pid 4242', rows: [{ k: 'State', v: st.sg.state, hl: st.sg.state !== 'running' }, { k: 'SIGINT', v: st.sg.ign.SIGINT ? 'ignore' : st.sg.h.SIGINT ? 'handler' : 'default' }, { k: 'Exit status', v: st.sg.exit ?? '–' }], foot: 'Handlers may only call async-signal-safe functions. Most real code just sets a flag, or uses <code>signalfd</code>.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Shared memory & message queues', tag: 'Concept',
        body: `<p><b>Shared memory</b> maps the same physical page into two processes: the fastest IPC there is (no copies), but you must add your own locking. A <b>message queue</b> lets the kernel hold discrete messages, copying each one in and out, with priorities.</p>
               <p>Try both, and run the race without a lock.</p>`,
        note: ['Real APIs', 'POSIX: <code>shm_open</code> + <code>mmap</code>, and <code>mq_open</code>/<code>mq_send</code>/<code>mq_receive</code>. They show up under <code>/dev/shm</code> and <code>/dev/mqueue</code>.'],
        scene(api) {
          const st = api.st, m = st.sm;
          const draw = () => {
            let s = '';
            const proc = (x, name) => R(x, 30, 180, 210, '', 12) + R(x, 30, 180, 34, 'dark', 12) + T(x + 90, 52, name, 'ip-wb');
            s += proc(20, 'process A') + proc(490, 'process B');
            if (m.mode === 'shm') {
              s += R(260, 90, 170, 110, 'hot', 12) + T(345, 112, 'one physical page', 'ip-m') + T(345, 150, `"${esc(m.text.slice(0, 16))}"`, 'ip-b') + (m.race ? T(345, 180, `counter = ${m.race.v.toLocaleString('en-US')}`, 'ip-m') : '');
              s += R(40, 120, 140, 40, 'on', 8) + T(110, 145, 'mapped at 0x7f3a…', 'ip-s') + R(510, 120, 140, 40, 'on', 8) + T(580, 145, 'mapped at 0x7f91…', 'ip-s');
              s += L(180, 140, 260, 140, 'on', 'marker-end="url(#ip-aro)"') + L(510, 140, 430, 140, 'on', 'marker-end="url(#ip-aro)"');
              s += T(580, 200, 'B sees:', 'ip-s') + T(580, 220, `"${esc(m.text.slice(0, 16))}"`, 'ip-m');
              if (m.race) s += R(20, 260, 650, 60, m.race.lock ? 'acc' : 'bad', 10) + T(345, 284, m.race.lock ? `with a lock: ${m.race.v.toLocaleString('en-US')} ✓ (every increment counted)` : `no lock: ${m.race.v.toLocaleString('en-US')} ✗ (expected 200,000)`, 'ip-b') + T(345, 306, m.race.lock ? 'sem_wait / sem_post around counter++' : 'counter++ is load, add, store: both read the same old value', 'ip-s');
            } else {
              s += R(220, 70, 250, 160, 'alt', 12) + T(345, 92, 'kernel message queue /jobs', 'ip-s');
              m.q.slice().sort((a, b) => b.p - a.p || a.id - b.id).slice(0, 5).forEach((q, i) => s += R(236, 104 + i * 24, 218, 20, q.p > 5 ? 'hot' : 'on', 5) + T(244, 118 + i * 24, `prio ${q.p} · "${q.t}"`, 'ip-m', 'start', 'style="font-size:11px"'));
              if (!m.q.length) s += T(345, 160, 'empty', 'ip-s');
              s += L(200, 150, 220, 150, '', 'marker-end="url(#ip-ar)"') + L(470, 150, 490, 150, '', 'marker-end="url(#ip-ar)"');
              s += T(110, 110, 'mq_send()', 'ip-m') + T(110, 130, 'copy → kernel', 'ip-s');
              s += T(580, 96, 'received:', 'ip-s'); m.got.slice(-6).forEach((g, i) => s += T(580, 116 + i * 18, `${g.t} (p${g.p})`, 'ip-m', 'middle', 'style="font-size:11px"'));
              s += T(345, 270, 'highest priority comes out first; same priority keeps FIFO order', 'ip-s');
            }
            api.svg(SVG(690, 330, s));
          };
          let n = 0;
          const o = api.overlay(`<button class="sbtn ${m.mode === 'shm' ? 'pri' : ''}" data-m="shm">Shared memory</button><button class="sbtn ${m.mode === 'mq' ? 'pri' : ''}" data-m="mq">Message queue</button><span id="ip-ctl"></span>`, 'bottom');
          const ctl = () => {
            const c = o.querySelector('#ip-ctl');
            c.innerHTML = m.mode === 'shm' ? `<input class="sinput" id="ip-tx" maxlength="16" value="${esc(m.text)}" style="width:150px;font-size:14px"> <button class="sbtn" data-a="race">Race, no lock</button> <button class="sbtn" data-a="lock">Race, locked</button>`
              : `<button class="sbtn" data-a="lo">send (prio 1)</button> <button class="sbtn" data-a="hi">send (prio 9)</button> <button class="sbtn" data-a="rcv">mq_receive</button>`;
            const tx = c.querySelector('#ip-tx'); if (tx) tx.oninput = () => { m.text = tx.value; draw(); api.refresh(); };
          };
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.m) { m.mode = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); ctl(); }
            const a = b.dataset.a;
            if (a === 'race') { let v = 0; for (let i = 0; i < 200000; i++) v += Math.random() < 0.31 ? 0 : 1; m.race = { v, lock: false }; }
            if (a === 'lock') m.race = { v: 200000, lock: true };
            if (a === 'lo' || a === 'hi') { if (m.q.length >= 5) return api.toast('Queue full: mq_send would block'); m.q.push({ id: n, p: a === 'hi' ? 9 : 1, t: (a === 'hi' ? 'urgent ' : 'job ') + (++n) }); m.copies++; }
            if (a === 'rcv') { if (!m.q.length) return api.toast('Empty: mq_receive would block'); m.q.sort((x, y) => y.p - x.p || x.id - y.id); m.got.push(m.q.shift()); m.copies++; }
            draw(); api.refresh();
          });
          ctl(); draw();
        },
        code: st => st.sm.mode === 'shm'
          ? { title: 'Shared memory', lines: [K('int') + ' fd = shm_open(' + S('"/demo"') + ', O_CREAT | O_RDWR, ' + N('0600') + ');', 'ftruncate(fd, ' + N('4096') + ');', K('char') + ' *p = mmap(NULL, ' + N('4096') + ', PROT_READ | PROT_WRITE,', '               MAP_SHARED, fd, ' + N('0') + ');', 'strcpy(p, ' + S('"hi from A"') + ');   ' + C('// B sees it at once'), '', C('// counters need a lock (or atomics)'), 'sem_wait(sem); (*counter)++; sem_post(sem);'], hl: st.sm.race ? [7] : [4] }
          : { title: 'POSIX message queue', lines: [K('mqd_t') + ' q = mq_open(' + S('"/jobs"') + ', O_CREAT | O_RDWR, ' + N('0600') + ', NULL);', 'mq_send(q, ' + S('"job 1"') + ', ' + N('6') + ', ' + N('1') + ');      ' + C('// priority 1'), 'mq_send(q, ' + S('"urgent"') + ', ' + N('7') + ', ' + N('9') + ');     ' + C('// priority 9'), '', K('unsigned') + ' prio;', 'mq_receive(q, buf, ' + N('8192') + ', &amp;prio);  ' + C('// → "urgent", 9')], hl: [5] },
        panel: st => ({ title: st.sm.mode === 'shm' ? 'Shared memory' : 'Message queue', rows: st.sm.mode === 'shm' ? [{ k: 'Kernel copies', v: 0, hl: true }, { k: 'Syscalls per write', v: 0 }, { k: 'Sync', v: 'your job' }] : [{ k: 'Kernel copies so far', v: st.sm.copies, hl: true }, { k: 'Queued', v: st.sm.q.length }, { k: 'Received', v: st.sm.got.length }], foot: 'Rule of thumb: queues for small messages, shared memory for big data (video frames, databases).' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Unix sockets vs TCP', tag: 'Concept',
        body: `<p>Sockets are two-way pipes that can also cross the network. Between processes on the <b>same machine</b>, a <b>Unix domain socket</b> skips the whole network stack: the kernel copies bytes straight into the peer's buffer.</p>
               <p>Send one message each way and count the layers it crosses.</p>`,
        note: ['In the wild', 'Docker\'s API is <code>/var/run/docker.sock</code>; PostgreSQL listens on <code>/var/run/postgresql/.s.PGSQL.5432</code> as well as TCP 5432. List them with <code>ss -x</code>.'],
        scene(api) {
          const st = api.st, k = st.sk; let raf = null;
          const UL = ['send()', 'socket layer', 'peer\'s receive buffer', 'recv()'];
          const TL = ['send()', 'socket layer', 'TCP: segment, seq, ack', 'IP: route, header', 'loopback device lo', 'IP: receive', 'TCP: reassemble, ack', 'recv()'];
          const draw = (which = null, f = 0) => {
            let s = T(175, 28, 'AF_UNIX · /run/app.sock', 'ip-b') + T(515, 28, 'AF_INET · 127.0.0.1:5432', 'ip-b');
            const col = (x, list, me) => list.forEach((l, i) => { const y = 42 + i * (list.length > 4 ? 40 : 80), lit = me && Math.floor(f * list.length) === i; s += R(x, y, 300, list.length > 4 ? 32 : 60, lit ? 'hot' : i === 0 || i === list.length - 1 ? 'acc' : 'alt', 7) + T(x + 150, y + (list.length > 4 ? 21 : 35), l, 'ip-t'); });
            col(25, UL, which === 'unix'); col(365, TL, which === 'tcp');
            s += T(345, 384, 'Unix-only extras: pass open fds (SCM_RIGHTS), learn the peer\'s uid (SO_PEERCRED)', 'ip-s');
            api.svg(SVG(690, 396, s));
          };
          const send = w => { cancelAnimationFrame(raf); const t0 = performance.now(), dur = w === 'unix' ? 700 : 1400; const fr = () => { const f = Math.min(0.999, (performance.now() - t0) / dur); draw(w, f); if (f < 0.999) raf = requestAnimationFrame(fr); else { k.last = w; k.layers = w === 'unix' ? 4 : 8; draw(); api.refresh(); api.toast(w === 'unix' ? 'Delivered: no headers, no checksums, no ACKs' : 'Delivered, after a full trip through TCP/IP'); } }; fr(); };
          const o = api.overlay(`<button class="sbtn pri" data-w="unix">Send via Unix socket</button><button class="sbtn" data-w="tcp">Send via TCP loopback</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) send(b.dataset.w); });
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => ({ title: 'Only the address differs', lines: [K('int') + ' s = socket(AF_UNIX, SOCK_STREAM, ' + N('0') + ');', K('struct') + ' sockaddr_un a = { .sun_family = AF_UNIX,', '    .sun_path = ' + S('"/run/app.sock"') + ' };', 'connect(s, (' + K('struct') + ' sockaddr *)&amp;a, ' + K('sizeof') + ' a);', '', K('int') + ' t = socket(AF_INET, SOCK_STREAM, ' + N('0') + ');', K('struct') + ' sockaddr_in b = { .sin_family = AF_INET,', '    .sin_port = htons(' + N('5432') + '), .sin_addr = { htonl(INADDR_LOOPBACK) } };', 'connect(t, (' + K('struct') + ' sockaddr *)&amp;b, ' + K('sizeof') + ' b);', '', C('// after that: identical send() / recv()')], hl: st.sk.last === 'tcp' ? [5, 6, 7, 8] : [0, 1, 2, 3] }),
        panel: st => ({ title: 'Last message', rows: [{ k: 'Socket type', v: st.sk.last ? (st.sk.last === 'unix' ? 'AF_UNIX' : 'AF_INET') : '–' }, { k: 'Layers crossed', v: st.sk.layers || '–', hl: true }, { k: 'Works across machines', v: st.sk.last === 'tcp' ? 'yes' : st.sk.last ? 'no' : '–' }], foot: 'Unix sockets typically get noticeably more throughput and lower latency than TCP over loopback; exact numbers depend on message size.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Deep dive: everything is an fd', tag: 'Deep dive',
        body: `<p>Files, pipes, sockets, terminals, even timers and signals: they're all reached through a small integer. Three layers sit behind it: the per-process <b>fd table</b> → a shared <b>open file description</b> (offset, flags) → the object itself.</p>
               <p>Open, dup, fork and read. Watch who shares an offset.</p>`,
        note: ['Lowest free number', 'open() always returns the <b>lowest unused</b> fd. That\'s why <code>close(1); open("log")</code> redirected stdout long before dup2 existed.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const D = st.fd; let s = T(20, 22, 'fd tables (per process)', 'ip-s', 'start') + T(300, 22, 'open file descriptions', 'ip-s', 'start') + T(520, 22, 'objects', 'ip-s', 'start');
            const ofY = {}; D.ofs.forEach((o, i) => ofY[o.id] = 40 + i * 64);
            const objs = [...new Set(D.ofs.map(o => o.obj))], obY = {}; objs.forEach((ob, i) => obY[ob] = 40 + i * 72);
            D.procs.forEach((p, pi) => {
              const x = 20 + pi * 132;
              s += R(x, 32, 120, 30, 'dark', 8) + T(x + 60, 52, 'pid ' + p.pid, 'ip-w');
              p.fds.forEach((of, fd) => {
                if (of == null) return; const y = 68 + fd * 30, sel = D.sel[0] === pi && D.sel[1] === fd;
                s += `<g data-id="${pi}:${fd}">` + R(x, y, 120, 26, sel ? 'on' : '', 5) + T(x + 14, y + 17, fd, 'ip-m') + T(x + 70, y + 17, '→ OF' + of, 'ip-s') + `</g>`;
                if (pi === D.procs.length - 1 || true) s += `<path d="M ${x + 120} ${y + 13} C ${x + 150} ${y + 13}, 270 ${ofY[of] + 22}, 296 ${ofY[of] + 22}" class="ip-l thin" style="stroke:var(--ink3);opacity:.6"/>`;
              });
            });
            D.ofs.forEach(o => { const y = ofY[o.id]; s += R(300, y, 190, 52, o.obj === 'file' ? 'acc' : 'alt', 8) + T(310, y + 18, `OF${o.id} · refs ${o.refs}`, 'ip-m', 'start') + T(310, y + 38, o.obj === 'file' ? `offset ${o.off} · ${o.fl}` : o.fl, 'ip-s', 'start'); s += L(490, y + 26, 516, obY[o.obj] + 26, 'thin', 'style="stroke:var(--ink3)"'); });
            objs.forEach(ob => { const y = obY[ob]; s += R(520, y, 150, 56, ob === 'file' ? 'hot' : '', 8) + T(530, y + 20, OBJ[ob][0], 'ip-m', 'start') + T(530, y + 40, ob === 'file' ? 'inode 47' : OBJ[ob][1], 'ip-s', 'start'); });
            if (D.last) s += R(20, 344, 650, 30, 'dark', 8) + T(32, 364, esc(D.last), 'ip-w', 'start', 'style="font-size:11px"');
            api.svg(SVG(690, 398, s));
          };
          const D = () => st.fd;
          const lowest = p => { let i = 0; while (p.fds[i] != null) i++; return i; };
          const newOF = (obj, fl) => { const o = { id: D().nid++, obj, off: 0, refs: 1, fl }; D().ofs.push(o); return o.id; };
          const gc = () => { D().ofs = D().ofs.filter(o => o.refs > 0); };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const [pi, fd] = g.dataset.id.split(':').map(Number); D().sel = [pi, fd]; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" data-a="open">open</button><button class="sbtn" data-a="read">read 5</button><button class="sbtn" data-a="dup">dup</button><button class="sbtn" data-a="fork">fork</button><button class="sbtn" data-a="pipe">pipe</button><button class="sbtn" data-a="close">close</button><button class="sbtn" data-a="reset">↺</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return; const d = D(), [pi, fd] = d.sel, p = d.procs[pi];
            if (a === 'open') { if (p.fds.length >= 9 && lowest(p) >= 9) return api.toast('Table full in this demo'); const n = lowest(p); p.fds[n] = newOF('file', 'O_RDONLY'); d.sel = [pi, n]; d.last = `pid ${p.pid}: open("notes.txt") = ${n}   (lowest free fd)`; }
            if (a === 'pipe') { if (lowest(p) >= 8) return api.toast('Table full in this demo'); const r = lowest(p); p.fds[r] = newOF('pipe', 'read end'); const w = lowest(p); p.fds[w] = newOF('pipe', 'write end'); d.last = `pid ${p.pid}: pipe(fds) → [${r}, ${w}]`; }
            if (a === 'dup') { const of = p.fds[fd]; if (of == null) return; if (lowest(p) >= 9) return api.toast('Table full in this demo'); const n = lowest(p); p.fds[n] = of; d.ofs.find(x => x.id === of).refs++; d.last = `pid ${p.pid}: dup(${fd}) = ${n}   → same open file description, same offset`; }
            if (a === 'fork') { if (d.procs.length > 1) return api.toast('Demo shows one child'); const c = { pid: 101, fds: p.fds.slice() }; c.fds.forEach(of => { if (of != null) d.ofs.find(x => x.id === of).refs++; }); d.procs.push(c); d.last = 'fork() → child 101 copies the fd TABLE; both point at the same descriptions'; }
            if (a === 'read') { const of = d.ofs.find(x => x.id === p.fds[fd]); if (!of) return; if (of.obj !== 'file') { d.last = `read(${fd}) on ${OBJ[of.obj][0]}: would block waiting for input`; } else { const got = CONTENT.slice(of.off, of.off + 5); of.off += got.length; d.last = `pid ${p.pid}: read(${fd}, buf, 5) = ${got.length}  "${got}"   offset now ${of.off}`; } }
            if (a === 'close') { const of = p.fds[fd]; if (of == null) return; p.fds[fd] = null; const x = d.ofs.find(q => q.id === of); x.refs--; d.last = `pid ${p.pid}: close(${fd})` + (x.refs ? `   (OF${of} still has ${x.refs} refs)` : `   → OF${of} freed`); gc(); }
            if (a === 'reset') st.fd = FD0();
            draw(); api.refresh();
          });
          draw();
        },
        code: st => ({ title: 'Look at a real one', lines: ['$ ls -l /proc/self/fd', `0 -> /dev/pts/0`, `1 -> /dev/pts/0`, `2 -> /dev/pts/0`, `3 -> /home/ada/notes.txt`, `4 -> pipe:[88231]`, `5 -> socket:[90412]`, '', '$ cat /proc/self/fdinfo/3', 'pos:    ' + N('5') + C('   ← lives in the open file description'), 'flags:  0100000'], hl: [9] }),
        panel: st => { const d = st.fd, [pi, fd] = d.sel, p = d.procs[pi]; const of = d.ofs.find(x => x.id === p.fds[fd]); return { title: `Selected: pid ${p.pid}, fd ${fd}`, rows: [{ k: 'Open file', v: of ? 'OF' + of.id : '–' }, { k: 'Object', v: of ? OBJ[of.obj][0] : '–' }, { k: 'Shared offset', v: of && of.obj === 'file' ? of.off : '–', hl: true }, { k: 'References', v: of ? of.refs : '–' }], foot: 'Click an fd row to select it. Two separate open() calls get separate offsets; dup() and fork() share one.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Pipes, signals, shared memory, queues and sockets all ride on file descriptors and the kernel's buffers. Click the pipeline to recall each part. Next: who is <b>allowed</b> to touch what.</p>`,
        quiz: [
          { q: 'In <code>ls | grep txt</code>, which call makes ls\'s stdout point at the pipe?', o: ['pipe()', 'dup2(fds[1], 1)', 'exec("ls")', 'wait()'], a: 1, why: 'dup2 copies the pipe\'s write-end descriptor into slot 1, before exec.' },
          { q: 'Which signal can a process never catch?', o: ['SIGINT', 'SIGTERM', 'SIGKILL', 'SIGUSR1'], a: 2, why: 'SIGKILL (and SIGSTOP) always take their default action.' },
          { q: 'After <code>fork()</code>, the child reads 5 bytes from an inherited file fd. The parent\'s offset…', o: ['Stays put', 'Also moves by 5: they share the open file description', 'Resets to 0', 'Becomes invalid'], a: 1, why: 'fork copies the fd table, but entries point at the same open file description, which holds the offset.' },
        ],
        scene(api) {
          const st = api.st;
          const P = [['ls', 0, 'ls writes to fd 1 (now the pipe)'], ['pipe', 3, '64 KiB kernel buffer, blocks when full'], ['grep', 6.4, 'grep reads fd 0, prints to the terminal']];
          const draw = () => {
            Iso.reset(36); let s = Iso.box(-0.5, -0.5, -0.4, 10, 3, 0.4, { cls: 'board' });
            s += Iso.line([[2, 1, 0.5], [6.4, 1, 0.5]], 'wire live');
            P.forEach(([id, x, t]) => s += Iso.box(x, 0, 0, id === 'pipe' ? 2.4 : 2, 2, id === 'pipe' ? 0.6 : 1.2, { cls: 'click' + (st.qp === id ? ' on' : ''), id, extra: Iso.textL(x + (id === 'pipe' ? 1.2 : 1), 2, id === 'pipe' ? 0.3 : 0.6, id, '', 13) }));
            const p = P.find(q => q[0] === st.qp); s += p ? Iso.pill(p[1] + 1, 1, 1.2, p[2], 'acc', 120) : Iso.pill(4.2, 1, 1, 'click a part', 'soft blink', 70);
            api.svg(Iso.svg(s, 40, 600, 340));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.qp = g.dataset.id; draw(); } });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'pipe + dup2', sub: 'wire processes', v: '|' }, { k: 'Signals', sub: 'async numbers', v: 'kill' }, { k: 'Shared memory', sub: 'zero copies', v: 'mmap' }, { k: 'Unix sockets', sub: 'local, fast', v: 'ss -x' }, { k: 'fd → OF → object', sub: 'shared offsets', v: '/proc/self/fd' }] }),
      },
    ],
  });
})();
