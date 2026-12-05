// OS course · Protection & Isolation
(() => {
  if (!document.getElementById('is-css')) {
    const css = document.createElement('style'); css.id = 'is-css';
    css.textContent = `svg .is-t{fill:var(--ink);font:600 12px var(--sans)} svg .is-b{fill:var(--ink);font:800 14px var(--sans)} svg .is-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .is-s{fill:var(--ink2);font:600 11px var(--mono)} svg .is-m{fill:var(--ink);font:700 12px var(--mono)} svg .is-w{fill:#fff;font:700 12px var(--mono)} svg .is-wb{fill:#fff;font:800 14px var(--sans)}
      svg .is-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .is-r.alt{fill:var(--panel2)} svg .is-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .is-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .is-r.full{fill:var(--accent);stroke:var(--accent)} svg .is-r.hot{fill:var(--on);stroke:var(--on)}
      svg .is-r.bad{fill:color-mix(in srgb,var(--bad) 18%,var(--panel));stroke:var(--bad);stroke-width:2} svg .is-r.badf{fill:var(--bad);stroke:var(--bad)} svg .is-r.ok{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2}
      svg .is-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .is-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
      svg .is-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .is-l.acc{stroke:var(--accent);stroke-width:2.5} svg .is-l.bad{stroke:var(--bad);stroke-width:2.5} svg .is-l.thin{stroke-width:1;stroke:var(--line)}
      svg .is-l.live{stroke:var(--bad);stroke-width:3;stroke-dasharray:8 6;animation:is-flow .5s linear infinite}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover .is-r{stroke:var(--accent);stroke-width:2.5} @keyframes is-flow{to{stroke-dashoffset:-14}}`;
    document.head.appendChild(css);
  }
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
    <marker id="is-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
    <marker id="is-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
  const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="is-r ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
  const T = (x, y, s, c = 'is-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
  const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="is-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const K = s => `<span class="k">${s}</span>`, C = s => `<span class="c">${s}</span>`, N = s => `<span class="n">${s}</span>`, S = s => `<span class="s">${s}</span>`;

  // ---------- step 1: permission check (the real algorithm) ----------
  const USERS = { ada: { uid: 1000, groups: ['ada', 'dev'], d: 'owner' }, bob: { uid: 1001, groups: ['bob', 'dev'], d: 'in group dev' }, eve: { uid: 1002, groups: ['eve'], d: 'everyone else' }, root: { uid: 0, groups: ['root'], d: 'superuser' } };
  const modeStr = m => ['r', 'w', 'x', 'r', 'w', 'x', 'r', 'w', 'x'].map((c, i) => m >> (8 - i) & 1 ? c : '-').join('');
  function permCheck(m, u, op) { // op 0=r 1=w 2=x
    const U = USERS[u], bit = 2 - op;
    if (U.uid === 0) return op < 2 ? [true, 'root', 'root bypasses r/w checks'] : [(m & 0o111) !== 0, 'root', (m & 0o111) ? 'root may exec: some x bit set' : 'even root needs one x bit to exec'];
    if (u === 'ada') return [!!(m >> (6 + bit) & 1), 'owner', 'uid matches owner → owner bits only'];
    if (U.groups.includes('dev')) return [!!(m >> (3 + bit) & 1), 'group', 'in group dev → group bits only'];
    return [!!(m >> bit & 1), 'other', 'not owner, not in group → other bits'];
  }

  // ---------- step 3: capabilities ----------
  const CAPS = ['CAP_NET_BIND_SERVICE', 'CAP_NET_RAW', 'CAP_SYS_TIME', 'CAP_SYS_MODULE', 'CAP_DAC_READ_SEARCH', 'CAP_KILL', 'CAP_CHOWN', 'CAP_SYS_ADMIN'];
  const ACTS = [['bind port 80', 'CAP_NET_BIND_SERVICE'], ['open a raw socket', 'CAP_NET_RAW'], ['set the system clock', 'CAP_SYS_TIME'], ['load a kernel module', 'CAP_SYS_MODULE'], ['read /etc/shadow', 'CAP_DAC_READ_SEARCH'], ['signal another user\'s process', 'CAP_KILL'], ['chown a file to someone else', 'CAP_CHOWN'], ['mount a file system', 'CAP_SYS_ADMIN']];

  // ---------- step 4: seccomp ----------
  const NORMAL = ['read', 'mmap', 'read', 'brk', 'write', 'futex', 'read', 'write'];
  const EVIL = ['openat', 'socket', 'connect', 'execve', 'ptrace'];
  const EVIL_ARGS = { openat: '"~/.ssh/id_ed25519"', socket: 'AF_INET', connect: 'evil.example:443', execve: '"/bin/sh"', ptrace: 'ATTACH, pid 1' };
  const ALLC = ['read', 'write', 'mmap', 'brk', 'futex', 'exit_group', 'openat', 'socket', 'connect', 'execve', 'ptrace'];

  Course.register({
    id: 'isolation',
    state: () => ({ mode: 0o640, user: 'bob', ps: { design: 'mono', hacked: false }, caps: { CAP_NET_BIND_SERVICE: true },
      sc: { allow: { read: 1, write: 1, mmap: 1, brk: 1, futex: 1, exit_group: 1 }, act: 'errno', on: true, log: [], dead: false, blocked: 0, passed: 0 },
      br: { hacked: false, iso: true, tried: [] }, kp: { kpti: false, res: null }, kk: { smep: true, smap: true, kaslr: true, base: 0x23a00000, res: null } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Users, groups, permission bits', tag: 'Play',
        body: `<p>Every file has an <b>owner</b>, a <b>group</b>, and 9 permission bits: read/write/execute for owner, group and others. The kernel picks <b>exactly one</b> class to check: owner if your uid matches, else group if you're a member, else other.</p>
               <p>Flip bits, switch users and watch the verdicts.</p>`,
        note: ['Gotcha', 'If the owner has <b>fewer</b> rights than the group, the owner really is denied: the kernel never "falls through" to the group bits. Try mode 070 as ada.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = T(345, 28, `-${modeStr(st.mode)}  ada dev  report.txt      (mode ${st.mode.toString(8).padStart(3, '0')})`, 'is-h');
            ['owner (ada)', 'group (dev)', 'other'].forEach((g, gi) => {
              const x = 60 + gi * 200, cls = permCheck(st.mode, st.user, 0)[1];
              s += R(x - 10, 44, 180, 112, cls === ['owner', 'group', 'other'][gi] ? 'on' : 'alt', 12) + T(x + 80, 66, g, 'is-b');
              ['r', 'w', 'x'].forEach((c, k) => { const bit = 8 - (gi * 3 + k), on = st.mode >> bit & 1; s += `<g data-id="b${bit}">` + R(x + k * 56, 80, 48, 60, on ? 'full' : '', 10) + T(x + k * 56 + 24, 118, on ? c : '-', on ? 'is-wb' : 'is-h', 'middle', 'style="font-size:22px"') + `</g>`; });
            });
            s += T(30, 186, 'who is asking?', 'is-s', 'start');
            Object.entries(USERS).forEach(([u, U], i) => { const x = 30 + i * 162; s += `<g data-id="u${u}">` + R(x, 196, 150, 50, st.user === u ? 'dark' : '', 10) + T(x + 75, 218, u + ' · uid ' + U.uid, st.user === u ? 'is-wb' : 'is-b') + T(x + 75, 236, U.d, st.user === u ? 'is-w' : 'is-s', 'middle', 'style="font-size:10px"') + `</g>`; });
            ['read', 'write', 'execute'].forEach((op, k) => { const [ok, , why] = permCheck(st.mode, st.user, k); const x = 30 + k * 216; s += R(x, 268, 204, 76, ok ? 'ok' : 'bad', 12) + T(x + 102, 294, (ok ? '✓ ' : '✗ ') + op, 'is-b') + T(x + 102, 316, ok ? 'allowed' : 'EACCES', 'is-m') + T(x + 102, 334, why.length > 30 ? why.slice(0, 29) + '…' : why, 'is-s', 'middle', 'style="font-size:9.5px"'); });
            api.svg(SVG(690, 356, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const id = g.dataset.id; if (id[0] === 'b') st.mode ^= 1 << +id.slice(1); else st.user = id.slice(1); draw(); api.refresh(); });
          const o = api.overlay(['640', '755', '600', '070', '777'].map(m => `<button class="sbtn" data-m="${m}">chmod ${m}</button>`).join(''), 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; st.mode = parseInt(b.dataset.m, 8); draw(); api.refresh(); if (b.dataset.m === '070' && st.user === 'ada') api.toast('ada owns it, yet is denied everything'); });
          draw();
        },
        code: st => ({ title: 'The kernel\'s check (simplified)', lines: [K('if') + ' (uid == ' + N('0') + ')            ' + K('return') + ' root_rules();', K('if') + ' (uid == inode->i_uid)  mode >>= ' + N('6') + ';  ' + C('// owner'), K('else if') + ' (in_group(i_gid)) mode >>= ' + N('3') + ';  ' + C('// group'), C('/* else: other bits as they are */'), K('return') + ' (mode &amp; want) == want ? ' + N('0') + ' : -EACCES;', '', `$ chmod ${st.mode.toString(8).padStart(3, '0')} report.txt`, `$ stat -c '%A %U %G' report.txt   ${C('# -' + modeStr(st.mode) + ' ada dev')}`], hl: [{ root: 0, owner: 1, group: 2, other: 3 }[permCheck(st.mode, st.user, 0)[1]], 4] }),
        panel: st => ({ title: `${st.user} → report.txt`, rows: [{ k: 'Class checked', v: permCheck(st.mode, st.user, 0)[1], hl: true }, ...['read', 'write', 'exec'].map((op, k) => ({ k: op, v: permCheck(st.mode, st.user, k)[0] ? 'yes' : 'no' }))], foot: '<code>id</code> shows your uid and groups. Directories reuse the bits: <b>x</b> means "may enter", <b>r</b> means "may list".' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Least privilege', tag: 'Concept',
        body: `<p>Assume every program has a bug. The question is how much damage that bug can do. <b>Least privilege</b>: give each part only the rights it needs. <b>Privilege separation</b>: split a program so the risky part (parsing input from the internet) runs with almost nothing.</p>
               <p>Pick a design, then exploit the parser.</p>`,
        note: ['Real designs', 'OpenSSH has used privilege separation since 2002: a tiny privileged monitor plus an unprivileged child per connection. nginx\'s master runs as root only to bind port 80; its workers run as an unprivileged user.'],
        scene(api) {
          const st = api.st, p = st.ps;
          const RES = [['/var/www/html (public)', 'www'], ['/etc/shadow (password hashes)', 'root'], ['~ada/.ssh keys', 'root'], ['load kernel modules', 'root'], ['other users\' files', 'root'], ['TLS private key', 'master']];
          const draw = () => {
            const mono = p.design === 'mono'; let s = '';
            if (mono) { s += R(30, 40, 260, 190, p.hacked ? 'bad' : '', 14) + T(160, 66, 'web server · uid 0 (root)', 'is-b') + R(60, 90, 200, 50, p.hacked ? 'badf' : 'alt', 10) + T(160, 120, 'HTTP parser', p.hacked ? 'is-wb' : 'is-b') + R(60, 154, 200, 50, p.hacked ? 'badf' : 'alt', 10) + T(160, 184, 'TLS + config + logging', p.hacked ? 'is-wb' : 'is-t'); }
            else {
              s += R(30, 40, 260, 80, '', 14) + T(160, 64, 'master · root', 'is-b') + T(160, 86, 'binds :443, reads TLS key', 'is-s') + T(160, 104, 'then never touches input', 'is-s');
              s += R(30, 140, 260, 100, p.hacked ? 'bad' : '', 14) + T(160, 162, 'worker · uid www-data', 'is-b') + T(160, 180, 'no caps · seccomp · read-only fs', 'is-s') + R(70, 192, 180, 36, p.hacked ? 'badf' : 'alt', 8) + T(160, 215, 'HTTP parser', p.hacked ? 'is-wb' : 'is-b');
              s += L(160, 120, 160, 140, '', 'marker-end="url(#is-ar)"');
            }
            s += T(500, 34, 'what the attacker can now reach', 'is-s');
            RES.forEach(([n, need], i) => {
              const y = 44 + i * 44, reach = p.hacked && (mono || need === 'www');
              s += R(340, y, 320, 36, reach ? 'badf' : p.hacked ? 'ok' : 'alt', 8) + T(354, y + 23, n, reach ? 'is-wb' : 'is-t', 'start', 'style="font-size:12.5px"') + T(648, y + 23, reach ? 'owned' : p.hacked ? 'safe' : '', reach ? 'is-w' : 'is-s', 'end');
              if (reach) s += L(mono ? 260 : 250, mono ? 115 : 210, 338, y + 18, 'live');
            });
            api.svg(SVG(690, 320, s));
          };
          const o = api.overlay(`<button class="sbtn ${p.design === 'mono' ? 'pri' : ''}" data-d="mono">One big root process</button><button class="sbtn ${p.design === 'sep' ? 'pri' : ''}" data-d="sep">Privilege-separated</button><button class="sbtn" data-a="hack">💥 Exploit the parser</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.d) { p.design = b.dataset.d; p.hacked = false; o.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('pri', x === b)); }
            if (b.dataset.a) { p.hacked = true; api.toast(p.design === 'mono' ? 'Root everywhere: game over' : 'Attacker is stuck as www-data in a box'); }
            draw(); api.refresh();
          });
          draw();
        },
        code: () => ({ title: 'Drop privileges after setup', lines: [K('int') + ' s = socket(AF_INET6, SOCK_STREAM, ' + N('0') + ');', 'bind(s, &amp;addr_port_443, ' + K('sizeof') + ' addr);  ' + C('// needs root/cap'), 'load_tls_key();', '', C('// now give it all up, in this order:'), 'setgroups(' + N('0') + ', NULL);', 'setgid(www_gid);', 'setuid(www_uid);           ' + C('// irreversible'), 'prctl(PR_SET_NO_NEW_PRIVS, ' + N('1') + ', ' + N('0') + ', ' + N('0') + ', ' + N('0') + ');', 'serve_forever(s);          ' + C('// parse untrusted input')], hl: [5, 6, 7] }),
        panel: st => ({ title: 'Blast radius', rows: [{ k: 'Design', v: st.ps.design === 'mono' ? 'monolith' : 'separated' }, { k: 'Exploited?', v: st.ps.hacked ? 'yes' : 'no' }, { k: 'Resources lost', v: st.ps.hacked ? (st.ps.design === 'mono' ? '6 / 6' : '1 / 6') : '–', hl: st.ps.hacked }], foot: 'Order matters: drop the group before the uid, or you lose the right to change groups.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Capabilities', tag: 'Play',
        body: `<p>Classic Unix had one all-powerful user: root. Linux splits root's powers into about 40 <b>capabilities</b> that can be granted one at a time. A web server needs <code>CAP_NET_BIND_SERVICE</code> to use port 80, not the power to load kernel modules.</p>
               <p>Grant capabilities to an ordinary process (uid 1000) and see what it can do.</p>`,
        note: ['The new root', '<code>CAP_SYS_ADMIN</code> covers so many operations (mounting, namespaces, many ioctls) that kernel developers call it "the new root". Avoid granting it.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            let s = T(20, 26, 'capabilities of ./server  (uid 1000) · click to grant / revoke', 'is-s', 'start');
            CAPS.forEach((c, i) => { const x = 20 + (i % 2) * 165, y = 36 + Math.floor(i / 2) * 50, on = st.caps[c]; s += `<g data-id="${c}">` + R(x, y, 158, 42, on ? 'full' : '', 8) + T(x + 79, y + 26, c.replace('CAP_', ''), on ? 'is-w' : 'is-m', 'middle', 'style="font-size:11px"') + `</g>`; });
            ACTS.forEach(([a, need], i) => { const y = 36 + i * 38, ok = !!st.caps[need]; s += R(360, y, 310, 32, ok ? 'ok' : 'bad', 8) + T(372, y + 21, (ok ? '✓ ' : '✗ ') + a, 'is-t', 'start') + T(660, y + 21, ok ? 'ok' : 'EPERM', 'is-s', 'end'); });
            s += T(175, 260, `${Object.values(st.caps).filter(Boolean).length} of 8 shown granted`, 'is-b');
            s += T(175, 282, '(a real root process has all ~40)', 'is-s');
            api.svg(SVG(690, 352, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.caps[g.dataset.id] = !st.caps[g.dataset.id]; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn" data-a="none">Drop all</button><button class="sbtn pri" data-a="web">Just what a web server needs</button><button class="sbtn" data-a="root">Full root</button>`, 'bottom');
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; st.caps = {}; if (a === 'web') st.caps.CAP_NET_BIND_SERVICE = true; if (a === 'root') CAPS.forEach(c => st.caps[c] = true); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Granting one capability', lines: ['$ sudo setcap cap_net_bind_service=+ep ./server', '$ getcap ./server', './server cap_net_bind_service=ep', '', '$ grep Cap /proc/$(pidof server)/status', 'CapEff: ' + N(Object.keys(st.caps).filter(c => st.caps[c]).length ? '0000000000000400' : '0000000000000000') + C('   # bit 10'), '$ capsh --decode=0000000000000400', '0x0000000000000400=cap_net_bind_service', '', C('# systemd unit: AmbientCapabilities=CAP_NET_BIND_SERVICE')], hl: [0, 5] }),
        panel: st => ({ title: './server', rows: [{ k: 'uid', v: '1000 (not root)' }, { k: 'Capabilities', v: Object.values(st.caps).filter(Boolean).length, hl: true }, { k: 'Actions allowed', v: ACTS.filter(a => st.caps[a[1]]).length + ' / 8' }], foot: '<code>man 7 capabilities</code> lists them all, with what each one unlocks.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'seccomp: a system-call filter', tag: 'Play',
        body: `<p>Every attack eventually needs a <b>system call</b>: open a file, make a socket, run a shell. <b>seccomp</b> lets a process install a filter (a tiny BPF program) that the kernel runs on <b>every syscall</b> it makes, from then on, irreversibly.</p>
               <p>Watch an image decoder's syscalls, then exploit it.</p>`,
        note: ['Who uses it', 'Chrome\'s renderers, Docker\'s default profile (it blocks dozens of syscalls), Android apps, OpenSSH, and systemd\'s <code>SystemCallFilter=</code>.'],
        scene(api) {
          const st = api.st, c = st.sc; let q = [], t = null, fly = [];
          const draw = () => {
            let s = R(20, 40, 150, 140, c.dead ? 'bad' : '', 14) + T(95, 66, 'image decoder', 'is-b') + T(95, 90, c.dead ? 'killed (SIGSYS)' : 'running', 'is-s');
            s += R(250, 30, 40, 170, c.on ? 'dark' : 'ghost', 8) + T(270, 220, c.on ? 'seccomp filter' : 'no filter', 'is-s');
            s += R(560, 40, 110, 140, 'acc', 14) + T(615, 110, 'kernel', 'is-b');
            fly.forEach(f => { const x = 170 + f.p * 390, blocked = f.v === 'deny' && f.p >= 0.27; const xx = blocked ? 170 + 0.27 * 390 : x; s += R(xx - 38, 92 + f.lane * 0, 76, 26, f.evil ? (blocked ? 'badf' : 'hot') : 'alt', 13) + T(xx, 109, f.n, blocked ? 'is-w' : 'is-m', 'middle', 'style="font-size:11px"'); });
            c.log.slice(-6).forEach((l, i) => s += T(20, 252 + i * 17, l.t, 'is-s', 'start', l.bad ? 'style="fill:var(--bad)"' : l.evil ? 'style="fill:#3fa34d"' : ''));
            s += T(670, 252, 'allowlist (click):', 'is-s', 'end');
            ALLC.forEach((n, i) => { const x = 444 + (i % 3) * 76, y = 260 + Math.floor(i / 3) * 26, on = c.allow[n]; s += `<g data-id="${n}">` + R(x, y, 72, 22, on ? 'full' : 'alt', 11) + T(x + 36, y + 15, n, on ? 'is-w' : 'is-s', 'middle', 'style="font-size:10px"') + `</g>`; });
            api.svg(SVG(690, 372, s));
          };
          const verdict = n => !c.on || c.allow[n] ? 'allow' : 'deny';
          const tick = () => {
            if (!c.dead && q.length && (!fly.length || fly[fly.length - 1].p > 0.35)) { const n = q.shift(); fly.push({ n: n.n, evil: n.evil, p: 0, v: verdict(n.n), lane: 0 }); }
            fly.forEach(f => f.p += 0.05);
            fly = fly.filter(f => {
              if (f.v === 'deny' && f.p >= 0.27 && !f.done) {
                f.done = true; c.blocked++;
                if (c.act === 'kill') { c.log.push({ t: `✗ ${f.n}(${EVIL_ARGS[f.n] || ''}) → SIGSYS: process killed`, bad: 1 }); c.dead = true; q = []; }
                else c.log.push({ t: `✗ ${f.n}(${EVIL_ARGS[f.n] || ''}) = -1 EPERM`, bad: 1 });
                setTimeout(() => { fly = fly.filter(x => x !== f); }, 400); api.refresh(); return true;
              }
              if (f.p >= 1) { c.passed++; c.log.push({ t: `✓ ${f.n}(${EVIL_ARGS[f.n] || '…'})${f.evil ? '  ← attacker succeeded!' : ''}`, evil: !f.evil ? 0 : 0, bad: f.evil ? 1 : 0 }); api.refresh(); return false; }
              return true;
            });
            draw();
          };
          t = setInterval(tick, 50); api.onLeave(() => clearInterval(t));
          const run = evil => { c.dead = false; q = NORMAL.map(n => ({ n })); if (evil) q.splice(4, 0, ...EVIL.map(n => ({ n, evil: true }))); q.push({ n: 'exit_group' }); };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; c.allow[g.dataset.id] = c.allow[g.dataset.id] ? 0 : 1; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn" data-a="run">▶ Decode a PNG</button><button class="sbtn pri" data-a="evil">💥 Malicious PNG</button><button class="sbtn ${c.on ? 'pri' : ''}" data-a="on">filter: ${c.on ? 'on' : 'off'}</button><button class="sbtn" data-a="act">on deny: ${c.act === 'kill' ? 'KILL' : 'EPERM'}</button>`, 'bottom');
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); const a = b?.dataset.a; if (!a) return;
            if (a === 'run' || a === 'evil') { c.log = []; run(a === 'evil'); }
            if (a === 'on') { c.on = !c.on; b.textContent = 'filter: ' + (c.on ? 'on' : 'off'); b.classList.toggle('pri', c.on); }
            if (a === 'act') { c.act = c.act === 'kill' ? 'errno' : 'kill'; b.textContent = 'on deny: ' + (c.act === 'kill' ? 'KILL' : 'EPERM'); }
            api.refresh();
          });
          run(false); draw();
        },
        code: st => ({ title: 'libseccomp', lines: [K('#include') + ' &lt;seccomp.h&gt;', 'scmp_filter_ctx ctx = seccomp_init(' + (st.sc.act === 'kill' ? 'SCMP_ACT_KILL_PROCESS' : 'SCMP_ACT_ERRNO(EPERM)') + ');', ...Object.keys(st.sc.allow).filter(k => st.sc.allow[k]).slice(0, 7).map(n => `seccomp_rule_add(ctx, SCMP_ACT_ALLOW, SCMP_SYS(${N(n)}), ${N(0)});`), 'seccomp_load(ctx);     ' + C('// irreversible from here'), 'decode_untrusted_png(buf);'], hl: [1] }),
        panel: st => ({ title: 'Filter', rows: [{ k: 'Status', v: st.sc.on ? 'loaded' : 'none' }, { k: 'Allowed syscalls', v: Object.values(st.sc.allow).filter(Boolean).length }, { k: 'Blocked calls', v: st.sc.blocked, hl: st.sc.blocked > 0 }, { k: 'Passed calls', v: st.sc.passed }], foot: '<code>grep Seccomp /proc/PID/status</code>: 0 none, 1 strict, 2 filter.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Sandboxing in browsers', tag: 'Concept',
        body: `<p>A browser runs untrusted code from every website. Chrome assumes a renderer <b>will</b> be exploited, so each site's renderer is a separate, locked-down process (on Linux: namespaces + seccomp-bpf). Only the <b>browser process</b> may touch files and the network, and it checks every request.</p>
               <p>Let a malicious page take over its renderer.</p>`,
        note: ['Site Isolation', 'After Spectre (2018), Chrome 67 turned on <b>Site Isolation</b> by default: different sites always get different processes, so even a memory leak inside one renderer can\'t reach another site\'s data.'],
        scene(api) {
          const st = api.st, b = st.br; let T1 = [];
          const ATT = [['open ~/.ssh/id_ed25519', 'seccomp + empty fs namespace', 'fs'], ['connect() to evil.example', 'no network syscalls', 'net'], ['read bank.example cookies', 'other site = other process', 'site'], ['IPC: "browser, read /etc/passwd"', 'browser validates: denied', 'ipc']];
          const draw = () => {
            let s = R(220, 20, 250, 70, '', 12) + T(345, 46, 'browser process', 'is-b') + T(345, 66, 'files, network, UI · trusted', 'is-s');
            const rs = b.iso ? [['evil.example', 40], ['bank.example', 380]] : [['evil.example + bank.example', 40]];
            rs.forEach(([n, x], i) => { const hacked = b.hacked && i === 0; s += R(x, 150, b.iso ? 270 : 610, 90, hacked ? 'bad' : 'acc', 12) + T(x + (b.iso ? 135 : 305), 176, 'renderer · ' + n, 'is-b') + T(x + (b.iso ? 135 : 305), 196, hacked ? 'EXPLOITED: attacker runs code here' : 'sandboxed: no files, no sockets', 'is-s', 'middle', hacked ? 'style="fill:var(--bad)"' : '') + L(x + (b.iso ? 135 : 305), 150, 345, 90, 'thin', 'style="stroke:var(--ink3)"'); });
            s += T(345, 120, 'IPC (Mojo)', 'is-s');
            ATT.forEach(([a, why, k], i) => {
              if (!b.tried.includes(k)) return; const y = 256 + i * 28; const leak = k === 'site' && !b.iso;
              s += R(40, y, 610, 24, leak ? 'badf' : 'ok', 6) + T(52, y + 16, (leak ? '✗ ' : '✓ blocked: ') + a, leak ? 'is-w' : 'is-t', 'start', 'style="font-size:11.5px"') + T(640, y + 16, leak ? 'same process: readable!' : why, leak ? 'is-w' : 'is-s', 'end');
            });
            api.svg(SVG(690, 376, s));
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="hack">💥 Visit evil.example</button><button class="sbtn ${b.iso ? 'pri' : ''}" data-a="iso">Site Isolation: ${b.iso ? 'on' : 'off'}</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          o.addEventListener('click', e => {
            const btn = e.target.closest('button'); const a = btn?.dataset.a; if (!a) return; T1.forEach(clearTimeout); T1 = [];
            if (a === 'hack') { b.hacked = true; b.tried = []; ATT.forEach(([, , k], i) => T1.push(setTimeout(() => { b.tried.push(k); draw(); api.refresh(); }, 500 + i * 600))); }
            if (a === 'iso') { b.iso = !b.iso; b.hacked = false; b.tried = []; btn.textContent = 'Site Isolation: ' + (b.iso ? 'on' : 'off'); btn.classList.toggle('pri', b.iso); }
            if (a === 'reset') { b.hacked = false; b.tried = []; }
            draw(); api.refresh();
          });
          api.onLeave(() => T1.forEach(clearTimeout));
          draw();
        },
        code: () => ({ title: 'See it yourself', lines: ['chrome://sandbox', '  Seccomp-BPF sandbox        Yes', '  Namespace sandbox          Yes', '  PID namespaces             Yes', '  Network namespaces         Yes', '', 'chrome://process-internals ' + C('# one process per site'), '', '$ ps -ef | grep -c "type=renderer"'], hl: [1, 2] }),
        panel: st => ({ title: 'Renderer exploit', rows: [{ k: 'Site Isolation', v: st.br.iso ? 'on' : 'off' }, { k: 'Attempts', v: st.br.tried.length }, { k: 'Successful', v: st.br.tried.includes('site') && !st.br.iso ? 1 : 0, hl: true }], foot: 'Real attacks chain a renderer bug with a <b>second</b> sandbox-escape bug. The sandbox makes each attack cost two zero-days.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Deep dive: Meltdown and KPTI', tag: 'Deep dive',
        body: `<p>For speed, the kernel used to stay mapped in every process's page table, protected only by a "supervisor-only" bit. <b>Meltdown</b> (disclosed January 2018) showed some CPUs would <b>speculatively</b> read such memory before the permission check failed, leaving a trace in the cache.</p>
               <p><b>KPTI</b> unmaps almost all of the kernel while user code runs. Toggle it and try the (conceptual) attack.</p>`,
        note: ['Spectre is different', 'Spectre tricks the branch predictor into speculatively running a victim\'s own code. It needs other fixes (retpolines, barriers, Site Isolation) rather than KPTI.'],
        scene(api) {
          const st = api.st, k = st.kp; let raf = null;
          const draw = (f = -1) => {
            let s = T(170, 26, 'page table while USER code runs', 'is-s');
            s += R(40, 36, 260, 150, k.kpti ? 'ghost' : 'alt', 10) + T(170, 60, 'kernel half', 'is-b');
            if (k.kpti) s += T(170, 100, 'not mapped at all', 'is-s') + R(70, 140, 200, 30, 'acc', 6) + T(170, 160, 'tiny entry trampoline only', 'is-s');
            else s += T(170, 92, 'mapped, marked supervisor-only', 'is-s') + R(80, 110, 180, 40, 'hot', 6) + T(170, 135, 'secret: 0x53 ("S")', 'is-m');
            s += R(40, 196, 260, 120, 'acc', 10) + T(170, 220, 'user half', 'is-b') + R(70, 240, 200, 60, '', 8) + T(170, 266, 'attacker\'s code', 'is-m') + T(170, 286, 'mov al, [kernel_addr]', 'is-s');
            if (f >= 0) { const y = 240 - f * (k.kpti ? 80 : 110); s += `<circle cx="300" cy="${y}" r="9" style="fill:${k.kpti && f > .8 ? 'var(--ink3)' : 'var(--bad)'}"/>` ; s += T(170, 336, k.kpti ? 'no translation → nothing to read' : 'speculative read of the secret…', 'is-b', 'middle', 'style="fill:var(--bad)"'); }
            // probe array
            s += T(500, 26, 'cache probe array (timing side channel)', 'is-s');
            for (let i = 0; i < 64; i++) { const v = 0x40 + i, hit = k.res && k.res.byte === v; const x = 360 + (i % 16) * 19, y = 36 + Math.floor(i / 16) * 30; s += R(x, y, 16, 24, hit ? 'badf' : 'alt', 3) + (i % 4 === 0 || hit ? T(x + 8, y + 16, String.fromCharCode(v), hit ? 'is-w' : 'is-s', 'middle', 'style="font-size:9px"') : ''); }
            s += T(510, 176, k.res ? (k.res.byte ? `fast entry = "${String.fromCharCode(k.res.byte)}": one byte of kernel memory leaked` : 'all entries slow: nothing leaked') : 'one entry will be "fast" if the secret leaks', 'is-b', 'middle', k.res && k.res.byte ? 'style="fill:var(--bad)"' : '');
            // syscall cost
            s += T(360, 222, 'cost of a system call (illustrative)', 'is-s', 'start');
            s += R(360, 232, 160, 20, 'full', 4) + T(526, 247, 'without KPTI', 'is-s', 'start');
            s += R(360, 260, k.kpti ? 210 : 160, 20, k.kpti ? 'hot' : 'alt', 4) + T(k.kpti ? 576 : 526, 275, k.kpti ? 'with KPTI' : 'KPTI off', 'is-s', 'start');
            s += T(360, 304, 'PCID avoids full TLB flushes on the switch', 'is-s', 'start');
            api.svg(SVG(690, 346, s));
          };
          const run = () => { cancelAnimationFrame(raf); k.res = null; const t0 = performance.now(); const fr = () => { const f = Math.min(1, (performance.now() - t0) / 1200); draw(f); if (f < 1) raf = requestAnimationFrame(fr); else { k.res = { byte: k.kpti ? 0 : 0x53 }; draw(); api.refresh(); } }; fr(); };
          const o = api.overlay(`<button class="sbtn pri" data-a="run">▶ Try the speculative read</button><button class="sbtn ${k.kpti ? 'pri' : ''}" data-a="kpti">KPTI: ${k.kpti ? 'on' : 'off'}</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); const a = b?.dataset.a; if (!a) return; if (a === 'run') run(); else { k.kpti = !k.kpti; k.res = null; b.textContent = 'KPTI: ' + (k.kpti ? 'on' : 'off'); b.classList.toggle('pri', k.kpti); draw(); api.refresh(); } });
          api.onLeave(() => cancelAnimationFrame(raf));
          draw();
        },
        code: st => ({ title: 'Check your machine', lines: ['$ grep . /sys/devices/system/cpu/vulnerabilities/*', `meltdown:   ${st.kp.kpti ? 'Mitigation: PTI' : 'Vulnerable'}`, 'spectre_v1: Mitigation: usercopy/swapgs barriers', 'spectre_v2: Mitigation: Retpolines; IBPB…', '', C('# boot options'), 'pti=on | pti=off', C('# newer CPUs are immune to Meltdown in hardware,'), C('# and the kernel skips PTI on them')], hl: [1] }),
        panel: st => ({ title: 'Meltdown', rows: [{ k: 'KPTI', v: st.kp.kpti ? 'on' : 'off' }, { k: 'Kernel mapped in user mode', v: st.kp.kpti ? 'no' : 'yes' }, { k: 'Leaked', v: st.kp.res ? (st.kp.res.byte ? '1 byte' : 'nothing') : '–', hl: true }], foot: 'This is a conceptual model: the real attack measures cache timing over many tries.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Deep dive: how the kernel guards itself', tag: 'Deep dive',
        body: `<p>Kernel bugs happen, so CPUs and Linux add tripwires. <b>SMEP</b>: the kernel may not <b>execute</b> user pages. <b>SMAP</b>: it may not even <b>read</b> them, except inside <code>copy_from_user()</code>. <b>KASLR</b>: the kernel loads at a random address each boot, so hard-coded addresses miss.</p>
               <p>Toggle each defence and fire the matching bug.</p>`,
        note: ['Defence in depth', 'None of these fix bugs. They turn "bug → full takeover" into "bug → crash", which buys time to patch.'],
        scene(api) {
          const st = api.st, k = st.kk;
          const hex = n => '0xffffffff' + (0x81000000 + (k.kaslr ? n : 0)).toString(16).padStart(8, '0');
          const draw = () => {
            let s = '';
            [['smep', 'SMEP', 'no executing user pages'], ['smap', 'SMAP', 'no touching user pages'], ['kaslr', 'KASLR', 'random kernel base']].forEach(([id, n, d], i) => {
              const x = 20 + i * 220, on = k[id];
              s += `<g data-id="${id}">` + R(x, 20, 210, 70, on ? 'full' : '', 12) + T(x + 105, 48, `${n}: ${on ? 'ON' : 'off'}`, on ? 'is-wb' : 'is-b') + T(x + 105, 70, d, on ? 'is-w' : 'is-s', 'middle', 'style="font-size:11px"') + `</g>`;
            });
            s += R(20, 110, 650, 80, 'alt', 12) + T(36, 132, 'kernel text base this boot', 'is-s', 'start') + T(345, 168, hex(k.base), 'is-h') + T(660, 132, k.kaslr ? 'randomised (2 MiB aligned)' : 'fixed: everyone knows it', 'is-s', 'end');
            if (k.res) s += R(20, 210, 650, 100, k.res.ok ? 'ok' : 'bad', 12) + T(40, 238, k.res.title, 'is-b', 'start') + k.res.lines.map((l, i) => T(40, 262 + i * 20, esc(l), 'is-m', 'start', 'style="font-size:11px"')).join('');
            else s += T(345, 260, 'fire a bug below', 'is-s');
            api.svg(SVG(690, 326, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; k[g.dataset.id] = !k[g.dataset.id]; k.res = null; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn" data-a="exec">bug: jump to user page</button><button class="sbtn" data-a="read">bug: read user ptr</button><button class="sbtn" data-a="addr">known address</button><button class="sbtn pri" data-a="boot">↻ Reboot</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return;
            if (a === 'exec') k.res = k.smep ? { ok: true, title: '✓ Stopped by SMEP', lines: ['BUG: unable to handle page fault … (exec of user page)', 'Oops: the bug crashes instead of running attacker code'] } : { ok: false, title: '✗ Kernel executed attacker\'s user-space code', lines: ['classic "ret2usr": user code now runs with ring-0 privileges'] };
            if (a === 'read') k.res = k.smap ? { ok: true, title: '✓ Stopped by SMAP', lines: ['direct *user_ptr outside copy_from_user() → page fault', 'legit paths use copy_from_user(), which opens the window (stac … clac)'] } : { ok: false, title: '✗ Kernel read attacker-controlled data', lines: ['a fake structure in user memory steered the kernel'] };
            if (a === 'addr') { const hit = !k.kaslr; k.res = hit ? { ok: false, title: '✗ Hard-coded address hit', lines: ['without KASLR, kernel symbols are at the same place on every machine'] } : { ok: true, title: '✓ Missed: KASLR moved the kernel', lines: ['guess ' + '0xffffffff81000000' + ' → wrong this boot', 'unless an info leak reveals the real base'] }; }
            if (a === 'boot') { k.base = (Math.random() * 480 | 0) * 0x200000; k.res = null; api.toast(k.kaslr ? 'New boot, new kernel address' : 'KASLR off: same address again'); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => ({ title: 'Real knobs', lines: ['$ grep -o -w "smep\\|smap" /proc/cpuinfo | sort -u', 'smap', 'smep', '', C('# kernel command line'), st.kk.kaslr ? 'kaslr       ' + C('# default on most distros') : 'nokaslr', '', C('# kernel code touching user memory, correctly:'), K('if') + ' (copy_from_user(&amp;req, uptr, ' + K('sizeof') + ' req))', '    ' + K('return') + ' -EFAULT;'], hl: [5] }),
        panel: st => ({ title: 'Defences', rows: [{ k: 'SMEP', v: st.kk.smep ? 'on' : 'off' }, { k: 'SMAP', v: st.kk.smap ? 'on' : 'off' }, { k: 'KASLR', v: st.kk.kaslr ? 'on' : 'off' }, { k: 'Last result', v: st.kk.res ? (st.kk.res.ok ? 'blocked' : 'compromised') : '–', hl: true }], foot: 'Also: stack canaries, read-only kernel data after boot, and control-flow integrity on newer CPUs.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Permission bits, privilege separation, capabilities, seccomp, sandboxes, and the kernel's own armour: layers, each assuming the one above might fail. Click a layer. Next: isolating whole systems with <b>containers and VMs</b>.</p>`,
        quiz: [
          { q: 'Mode <code>070</code>, owner ada (in group dev). Can ada read the file?', o: ['Yes, via the group bits', 'No: as the owner, only the owner bits (---) are checked', 'Only if root', 'Yes, owners can always read'], a: 1, why: 'The kernel picks exactly one class. Ada matches the owner class, which has no rights.' },
          { q: 'A server only needs to listen on port 443. The least-privilege choice is…', o: ['Run it as root', 'Give it CAP_SYS_ADMIN', 'Give it CAP_NET_BIND_SERVICE as an ordinary user', 'Disable the firewall'], a: 2, why: 'One narrow capability instead of all of root.' },
          { q: 'What does KPTI defend against?', o: ['Spectre v1', 'Meltdown: reading kernel memory mapped in user mode', 'Buffer overflows in user programs', 'Brute-force passwords'], a: 1, why: 'It unmaps the kernel while user code runs, so there is nothing to speculatively read.' },
        ],
        scene(api) {
          const st = api.st;
          const LY = [['bits', 'permission bits: who may touch a file'], ['caps', 'capabilities: slices of root'], ['seccomp', 'seccomp: which syscalls at all'], ['sandbox', 'sandbox: a process with nothing'], ['kernel', 'SMEP/SMAP/KASLR/KPTI: the core']];
          const draw = () => {
            Iso.reset(30); let s = '';
            LY.forEach(([id], i) => { const w = 10 - i * 1.6; s += Iso.box(i * 0.8, i * 0.8, i * 0.7, w, w, 0.6, { cls: 'click' + (st.ql === id ? ' on' : ''), id, extra: Iso.textL(i * 0.8 + w / 2, i * 0.8 + w, i * 0.7 + 0.3, id, '', 11) }); });
            const l = LY.find(q => q[0] === st.ql); s += Iso.pill(5, 5, 3.4, l ? l[1] : 'click a layer', l ? 'acc' : 'soft blink', 70);
            api.svg(Iso.svg(s, 40, 600, 360));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.ql = g.dataset.id; draw(); } });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'rwx bits', sub: 'one class checked', v: 'chmod' }, { k: 'Least privilege', sub: 'split + drop', v: 'setuid' }, { k: 'Capabilities', sub: '~40 slices of root', v: 'setcap' }, { k: 'seccomp', sub: 'syscall allowlist', v: 'BPF' }, { k: 'Kernel armour', sub: 'crash, don\'t own', v: 'SMEP' }] }),
      },
    ],
  });
})();
