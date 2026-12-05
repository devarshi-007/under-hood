// OS course · Performance Tools & Tracing
(() => {
  // Shared helpers for the "Kernel Internals" unit. Every lesson in the unit carries this guarded copy,
  // because load order is not guaranteed.
  window.OSKI = window.OSKI || (() => {
    if (!document.getElementById('ki-css')) {
      const css = document.createElement('style'); css.id = 'ki-css';
      css.textContent = `svg .ki-t{fill:var(--ink);font:600 12px var(--sans)} svg .ki-b{fill:var(--ink);font:800 14px var(--sans)} svg .ki-h{fill:var(--ink);font:800 17px var(--sans)}
        svg .ki-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ki-m{fill:var(--ink);font:700 12px var(--mono)} svg .ki-w{fill:#fff;font:700 12px var(--mono)} svg .ki-wb{fill:#fff;font:800 14px var(--sans)}
        svg .ki-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ki-r.alt{fill:var(--panel2)} svg .ki-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
        svg .ki-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .ki-r.full{fill:var(--accent);stroke:var(--accent)} svg .ki-r.hot{fill:var(--on);stroke:var(--on)}
        svg .ki-r.bad{fill:var(--bad);stroke:var(--bad)} svg .ki-r.badsoft{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
        svg .ki-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .ki-r.grey{fill:var(--ink3);stroke:var(--ink3)}
        svg .ki-r.soft{fill:color-mix(in srgb,var(--accent) 35%,var(--panel));stroke:none} svg .ki-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
        svg .ki-r.term{fill:#1b1d22;stroke:#30333a}
        svg .ki-tt{fill:#d7dae0;font:600 11.5px var(--mono)} svg .ki-tg{fill:#7fd6a0;font:700 11.5px var(--mono)} svg .ki-ty{fill:#f0c674;font:600 11.5px var(--mono)}
        svg .ki-tr{fill:#ff8a80;font:700 11.5px var(--mono)} svg .ki-tc{fill:#8b9099;font:600 11.5px var(--mono)}
        svg .ki-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .ki-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:ki-flow .5s linear infinite}
        svg .ki-l.acc{stroke:var(--accent);stroke-width:2.5} svg .ki-l.bad{stroke:var(--bad);stroke-width:2.5} svg .ki-l.thin{stroke-width:1;stroke:var(--line)} svg .ki-l.dash{stroke-dasharray:5 4}
        svg [data-id]{cursor:pointer} svg g[data-id]:hover .ki-r{stroke:var(--accent);stroke-width:2.5}
        a.ki-a{color:var(--accent);font-weight:700}
        svg .ki-pop{animation:ki-pop .35s ease-out} @keyframes ki-pop{from{opacity:0}}
        @keyframes ki-flow{to{stroke-dashoffset:-14}} @keyframes ki-blink{50%{opacity:.2}} svg .ki-blink{animation:ki-blink 1s step-end infinite}`;
      document.head.appendChild(css);
    }
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="ki-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="ki-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="ki-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
    const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="ki-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, c = 'ki-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="ki-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    const P = (d, c = '', ex = '') => `<path class="ki-l ${c}" d="${d}" ${ex}/>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const fmt = n => Math.round(n).toLocaleString('en-US');
    // terminal: lines are strings or [text, cls]; long lines wrap; only the last lines that fit are shown
    function term(x, y, w, h, lines, title) {
      const cw = 6.95, max = Math.max(10, Math.floor((w - 20) / cw)), lh = 16.5, top = title ? 22 : 8;
      const rows = [];
      lines.forEach(l => {
        let [t, c] = Array.isArray(l) ? l : [l, null];
        if (!c) c = t.startsWith('$ ') ? 'p' : 'ki-tt';
        let first = true;
        do { rows.push([t.slice(0, max), c, first]); t = t.slice(max); first = false; } while (t.length);
      });
      const fit = Math.floor((h - top - 8) / lh), vis = rows.slice(-fit);
      let s = R(x, y, w, h, 'term', 9);
      if (title) s += `<circle cx="${x + 13}" cy="${y + 11}" r="3.5" fill="#ff5f57"/><circle cx="${x + 25}" cy="${y + 11}" r="3.5" fill="#febc2e"/><circle cx="${x + 37}" cy="${y + 11}" r="3.5" fill="#28c840"/>` + T(x + w / 2, y + 15, esc(title), 'ki-tc');
      vis.forEach(([t, c, first], i) => {
        const yy = y + top + 13 + i * lh;
        if (c === 'p') s += `<text class="ki-tt" x="${x + 10}" y="${yy}" xml:space="preserve">` + (first ? `<tspan class="ki-tg">$</tspan>${esc(t.slice(1))}` : esc(t)) + '</text>';
        else s += `<text class="${c}" x="${x + 10}" y="${yy}" xml:space="preserve">${esc(t)}</text>`;
      });
      return s;
    }
    // syntax-coloured code panel; a line may be [text, lang] to override the language
    const KW = new Set(('static const struct int void char long unsigned signed short return if else while for do break continue sizeof size_t ssize_t loff_t ' +
      'u8 u16 u32 u64 bool true false NULL __init __exit __user __rcu goto switch case default typedef enum union extern inline volatile _Atomic SEC').split(' '));
    function hlLine(line, lang) {
      if (lang === 'txt') return esc(line);
      let out = '', m;
      const re = lang === 'sh'
        ? /((?:^|\s)#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|(^\$ )|([\s\S])/g
        : /(\/\/.*$|\/\*.*?\*\/|^\s*#\s*\w+)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|([A-Za-z_]\w*)|([\s\S])/g;
      while ((m = re.exec(line))) {
        if (lang === 'sh') {
          if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="k">$ </span>`;
          else out += esc(m[4]);
        } else {
          if (m[1]) out += /^\s*#/.test(m[1]) ? `<span class="k">${esc(m[1])}</span>` : `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="n">${m[3]}</span>`;
          else if (m[4]) out += KW.has(m[4]) ? `<span class="k">${m[4]}</span>` : m[4];
          else out += esc(m[5]);
        }
      }
      return out;
    }
    const code = (title, lines, hl = [], lang = 'c') => ({ title, lines: lines.map(l => Array.isArray(l) ? hlLine(l[0], l[1]) : hlLine(l, lang)), hl });
    const over = (api, html) => api.overlay(html, 'bottom');
    const every = (api, fn, ms) => { const h = setInterval(fn, ms); api.onLeave(() => clearInterval(h)); return h; };
    const anim = (api, fn) => { let id, on = true; const f = t => { if (!on) return; if (fn(performance.now()) !== false) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); api.onLeave(() => { on = false; cancelAnimationFrame(id); }); };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    return { SVG, R, T, L, P, esc, fmt, term, code, hlLine, over, every, anim, onId, ease };
  })();
})();
(() => {
  const { SVG, R, T, L, P, esc, fmt, term, code, over, every, anim, onId, ease } = window.OSKI;
  const W = 690;

  // ---------- flame graph helpers (shared by steps 4, 5, 7) ----------
  function buildTree(folded) {
    const root = { n: 'all', v: 0, ch: {} };
    Object.entries(folded).forEach(([stack, c]) => {
      root.v += c; let node = root;
      stack.split(';').forEach(f => { node = node.ch[f] || (node.ch[f] = { n: f, v: 0, ch: {} }); node.v += c; });
    });
    return root;
  }
  const hue = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const KERN = /^(entry_|do_|ksys_|vfs_|tcp_|ip_|__x64|schedule|io_schedule|futex|ext4|__lll|native_)/;
  const fcol = n => { const h = hue(n); return KERN.test(n) ? `hsl(${28 + h % 10},85%,${62 + h % 8}%)` : `hsl(${h % 40},${70 + h % 20}%,${60 + h % 10}%)`; };
  // draw a flame graph (root at the bottom); zoom = array of frame names from the root
  function flame(root, x0, y0, w, h, zoom, idp, hl) {
    const rowH = 22, maxRows = Math.floor(h / rowH);
    let s = '', base = root, path = [];
    for (const z of zoom || []) { if (base.ch[z]) { base = base.ch[z]; path.push(z); } else break; }
    // ancestors of the zoomed frame, full width, dimmed
    const anc = [root]; let nd = root; path.forEach(p => { nd = nd.ch[p]; anc.push(nd); });
    const yAt = d => y0 + h - (d + 1) * rowH;
    anc.slice(0, -1).forEach((a, d) => { s += `<g data-id="${idp}${path.slice(0, d).join(';')}"><rect x="${x0}" y="${yAt(d)}" width="${w}" height="${rowH - 2}" rx="3" style="fill:var(--panel2);stroke:var(--line)"/>` + T(x0 + 6, yAt(d) + 15, esc(a.n) + ' ↩', 'ki-s', 'start') + '</g>'; });
    const draw = (node, x, d, pth) => {
      if (d >= maxRows) return;
      const ww = node.v / base.v * w; if (ww < 1) return;
      const lab = node.n.length * 6.4 + 8 < ww ? node.n : ww > 30 ? node.n.slice(0, Math.max(1, Math.floor((ww - 14) / 6.4))) + '…' : '';
      const on = hl && hl(node.n);
      s += `<g data-id="${idp}${pth.join(';')}"><rect x="${x + 0.5}" y="${yAt(d)}" width="${Math.max(0.5, ww - 1)}" height="${rowH - 2}" rx="3" style="fill:${fcol(node.n)};stroke:${on ? 'var(--bad)' : 'rgba(0,0,0,.12)'};stroke-width:${on ? 2.5 : 1}"/>` + (lab ? `<text x="${x + 5}" y="${yAt(d) + 15}" style="font:600 11px var(--mono);fill:#2a1a0a">${esc(lab)}</text>` : '') + '</g>';
      let cx = x; Object.keys(node.ch).sort().forEach(k => { const c = node.ch[k]; draw(c, cx, d + 1, pth.concat(k)); cx += c.v / base.v * w; });
    };
    draw(base, x0, anc.length - 1, path);
    return s;
  }
  const pct = (v, t) => t ? (100 * v / t).toFixed(1) + '%' : '0%';
  const findNode = (root, path) => { let n = root; for (const p of path) { n = n && n.ch[p]; } return n; };

  // ---------- step 1: USE ----------
  const RES = ['CPU', 'Memory', 'Disk', 'Network'];
  const CMD = {
    CPU: { U: 'mpstat -P ALL 1', S: 'vmstat 1  (r column)', E: 'dmesg | grep -i mce' },
    Memory: { U: 'free -m', S: 'vmstat 1  (si/so)', E: 'dmesg | grep -i oom' },
    Disk: { U: 'iostat -x 1  (%util)', S: 'iostat -x 1  (aqu-sz)', E: 'dmesg | grep -i "i/o error"' },
    Network: { U: 'sar -n DEV 1', S: 'nstat | grep -i retrans', E: 'ip -s link' },
  };
  const SCEN = {
    cpu: { n: 'CPU-bound', v: { CPU: { U: ['%idle 0.4 on all 8 CPUs', 2], S: ['r = 23 (8 CPUs)', 2], E: ['none', 0] }, Memory: { U: ['available 9.1 of 16 GiB', 0], S: ['si 0  so 0', 0], E: ['none', 0] }, Disk: { U: ['%util 3', 0], S: ['aqu-sz 0.0', 0], E: ['none', 0] }, Network: { U: ['rx 40 Mbit/s of 1 Gbit/s', 0], S: ['retrans 0.01%', 0], E: ['errors 0', 0] } }, ans: 'CPU is saturated: 23 runnable threads for 8 CPUs. Next: profile it (perf record).' },
    mem: { n: 'swapping', v: { CPU: { U: ['%idle 55, %wa 30', 1], S: ['r = 2, b = 9', 1], E: ['none', 0] }, Memory: { U: ['available 120 MiB of 16 GiB', 2], S: ['si 2400  so 3100 (KB/s)', 2], E: ['oom-kill: java (pid 4412)', 2] }, Disk: { U: ['%util 92 (swap partition)', 1], S: ['aqu-sz 6.3', 1], E: ['none', 0] }, Network: { U: ['rx 20 Mbit/s', 0], S: ['retrans 0.02%', 0], E: ['errors 0', 0] } }, ans: 'Memory is saturated: the kernel swaps (si/so) and the OOM killer fired. The disk load is a symptom.' },
    disk: { n: 'disk-bound', v: { CPU: { U: ['%idle 70, %wa 25', 1], S: ['r = 1, b = 6', 1], E: ['none', 0] }, Memory: { U: ['available 8.2 GiB', 0], S: ['si 0  so 0', 0], E: ['none', 0] }, Disk: { U: ['%util 100', 2], S: ['aqu-sz 31.5, w_await 180 ms', 2], E: ['none', 0] }, Network: { U: ['rx 15 Mbit/s', 0], S: ['retrans 0%', 0], E: ['errors 0', 0] } }, ans: 'The disk is saturated: a queue of 31 requests and 180 ms waits. Threads sit in state D ("b" in vmstat).' },
    net: { n: 'bad NIC/cable', v: { CPU: { U: ['%idle 88', 0], S: ['r = 1', 0], E: ['none', 0] }, Memory: { U: ['available 10 GiB', 0], S: ['si 0  so 0', 0], E: ['none', 0] }, Disk: { U: ['%util 4', 0], S: ['aqu-sz 0.1', 0], E: ['none', 0] }, Network: { U: ['rx 60 Mbit/s of 1 Gbit/s', 0], S: ['retrans 4.8%', 2], E: ['RX errors 18,204 (crc)', 2] } }, ans: 'Network errors: CRC errors and retransmits, at low utilization. Suspect the cable, port or driver.' },
  };

  // ---------- step 2: vmstat / iostat model ----------
  function sysModel(ld) {
    const ncpu = 4, hog = ld.cpu ? 6 : 0, io = ld.disk, mem = ld.mem;
    const us = Math.min(99, 4 + hog * 16 + (mem ? 4 : 0)), wa = io ? (hog ? 3 : 28) : mem ? 22 : 0, sy = 2 + (io ? 4 : 0) + (mem ? 6 : 0);
    const id = Math.max(0, 100 - us - wa - sy);
    const r = (hog ? hog + 1 : 1) + (Math.random() * 2 | 0), b = (io ? 4 : 0) + (mem ? 5 : 0);
    const free = mem ? 90000 + Math.random() * 30000 | 0 : 6123344, swpd = mem ? 3891200 : 0, si = mem ? 1800 + Math.random() * 900 | 0 : 0, so = mem ? 2600 + Math.random() * 900 | 0 : 0;
    const bo = io ? 182000 + Math.random() * 20000 | 0 : 40, bi = io ? 900 : mem ? si : 3;
    const util = io ? 100 : mem ? 88 : 2, aqu = io ? 28 + Math.random() * 6 : mem ? 5 : 0.02, wawait = io ? 160 + Math.random() * 40 : mem ? 40 : 0.5;
    const load = (r + b) * 0.9;
    return { ncpu, us, sy, id, wa, r, b, free, swpd, si, so, bi, bo, util, aqu, wawait, load, cs: 900 + hog * 300 + (io ? 2000 : 0), inr: 500 + (io ? 3000 : 0) };
  }
  const pad = (v, n) => String(v).padStart(n);

  // ---------- step 3: perf stat ----------
  const PS = {
    rows: { n: './sum rows', ms: 13.10, cyc: 41912553, ins: 100715231, miss: 1048962, desc: 'row by row: consecutive addresses' },
    cols: { n: './sum cols', ms: 315.4, cyc: 1009133018, ins: 100716004, miss: 16402177, desc: 'column by column: a 16 KiB jump each time' },
  };

  // ---------- step 4: sampled program ----------
  const PROG = [
    ['main;handle_request;parse_json;memchr', 20], ['main;handle_request;parse_json;malloc;_int_malloc', 8],
    ['main;handle_request;render_page;format_number', 12], ['main;handle_request;render_page;deflate;longest_match', 25],
    ['main;handle_request;db_query;send;entry_SYSCALL_64;tcp_sendmsg', 5], ['main;log_line;vfprintf', 10], ['main;gc_collect;mark_objects', 7],
  ];
  const pick = list => { const tot = list.reduce((a, b) => a + b[1], 0); let r = Math.random() * tot; for (const [s, w] of list) { if ((r -= w) <= 0) return s; } return list[0][0]; };

  // ---------- step 5: one request, on and off CPU ----------
  const REQ = [
    { ms: 8, on: true, st: 'main;handle;parse_request', lab: 'parse' },
    { ms: 30, on: false, st: 'main;handle;load_template;read;ksys_read;ext4_file_read_iter;io_schedule', lab: 'read() disk' },
    { ms: 6, on: true, st: 'main;handle;render', lab: 'render' },
    { ms: 40, on: false, st: 'main;handle;update_cache;pthread_mutex_lock;__lll_lock_wait;futex_wait;schedule', lab: 'mutex wait' },
    { ms: 4, on: true, st: 'main;handle;compress', lab: 'compress' },
    { ms: 12, on: false, st: 'main;handle;db_query;recv;tcp_recvmsg;schedule', lab: 'recv() db' },
  ];

  // ---------- step 6: tracing overhead (illustrative µs per syscall) ----------
  const TOOLS = {
    none: { n: 'no tracing', x: 0, how: 'just the program' },
    strace: { n: 'strace', x: 20, how: 'ptrace: the program stops twice per syscall and strace (another process) reads its registers' },
    ptrace: { n: 'perf trace', x: 1.0, how: 'tracepoints into a per-CPU ring buffer, read by perf' },
    ftrace: { n: 'ftrace', x: 0.2, how: 'in-kernel tracepoint writes into the trace ring buffer' },
    bpf: { n: 'eBPF count', x: 0.1, how: 'a tiny program bumps a map counter; nothing per event leaves the kernel' },
  };
  const BASE = 0.25, NSYS = 2e6;

  // ---------- step 7: the slow service ----------
  function svc(fix) {
    const f = {
      'main;worker;handle_request;parse_http': 9, 'main;worker;handle_request;route;lookup_handler': 4,
      'main;worker;handle_request;app_logic;render_json;json_escape': 12,
      'main;worker;handle_request;build_response;copy_body;__memmove_avx_unaligned_erms': fix.copy ? 1 : 26,
      'main;worker;handle_request;build_response;add_headers': 3,
      'main;worker;handle_request;metrics_inc;pthread_spin_lock': fix.lock ? 0 : 31,
      'main;worker;handle_request;metrics_inc;counter_add': fix.lock ? 1 : 1,
      'main;worker;handle_request;writev;entry_SYSCALL_64;tcp_sendmsg': fix.copy ? 6 : 5,
      'main;worker;poll_events;epoll_wait': 4,
    };
    Object.keys(f).forEach(k => { if (!f[k]) delete f[k]; });
    return f;
  }

  Course.register({
    id: 'perf',
    state: () => ({
      use: { sc: 'cpu', open: {} },
      ld: { cpu: true, disk: false, mem: false },
      ps: { prog: 'rows', run: 0, done: { rows: false, cols: false } },
      fg: { fold: {}, n: 0, zoom: [], last: null, cur: PROG[0][0] },
      off: { view: 'on', t: 0, zoom: [] },
      tr: { tool: 'strace', prog: 0, t0: 0 },
      sv: { fix: { lock: false, copy: false }, zoom: [], sel: null },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'The USE method', tag: 'Play',
        body: `<p>"The server is slow." Where do you start? Brendan Gregg's <b>USE method</b>: for every resource, check <b>Utilization</b> (how busy), <b>Saturation</b> (how much work is queued) and <b>Errors</b>. Twelve quick checks find most bottlenecks before you open a profiler.</p>
               <p>Pick a mystery, then click cells to probe.</p>`,
        note: ['Busy is not the problem', 'A disk at 100% utilization with an empty queue may be fine; saturation (a queue that keeps growing) is what makes things slow.'],
        scene(api) {
          const st = api.st, u = st.use;
          const draw = () => {
            const sc = SCEN[u.sc];
            let s = T(16, 26, 'mystery: ' + sc.n, 'ki-s', 'start');
            ['Utilization', 'Saturation', 'Errors'].forEach((h, j) => s += T(210 + j * 160, 26, h, 'ki-b'));
            RES.forEach((r, i) => {
              const y = 40 + i * 74;
              s += R(16, y, 110, 64, 'dark', 10) + T(71, y + 38, r, 'ki-wb');
              ['U', 'S', 'E'].forEach((k, j) => {
                const id = r + '.' + k, open = u.open[id], [txt, lvl] = sc.v[r][k], x = 134 + j * 160;
                s += `<g data-id="${id}">` + R(x, y, 152, 64, open ? (lvl === 2 ? 'bad' : lvl === 1 ? 'on' : 'acc') : 'ghost', 10) +
                  (open ? T(x + 76, y + 26, esc(txt.length > 24 ? txt.slice(0, 23) + '…' : txt), lvl === 2 ? 'ki-w' : 'ki-m', 'middle', 'style="font-size:11px"') + T(x + 76, y + 46, lvl === 2 ? 'PROBLEM' : lvl === 1 ? 'elevated' : 'ok', lvl === 2 ? 'ki-wb' : 'ki-s')
                    : T(x + 76, y + 30, '?', 'ki-h') + T(x + 76, y + 50, esc(CMD[r][k].split(' | ')[0].split('  ')[0]), 'ki-s', 'middle', 'style="font-size:10px"')) + '</g>';
              });
            });
            const found = Object.keys(u.open).some(id => { const [r, k] = id.split('.'); return sc.v[r][k][1] === 2; });
            s += R(16, 344, 658, 50, found ? 'full' : 'alt', 10) + T(345, 374, found ? esc(sc.ans) : `${Object.keys(u.open).length} of 12 checks done`, found ? 'ki-wb' : 'ki-t', 'middle', 'style="font-size:12.5px"');
            api.svg(SVG(W, 404, s));
          };
          onId(api, id => { if (!u.open[id]) { u.open[id] = 1; const [r, k] = id.split('.'); if (SCEN[u.sc].v[r][k][1] === 2 && !u.toasted) { u.toasted = 1; api.toast('Found a red flag'); } } draw(); api.refresh(); });
          const o = over(api, Object.entries(SCEN).map(([k, v]) => `<button class="sbtn ${u.sc === k ? 'pri' : ''}" data-s="${k}">${v.n}</button>`).join(''));
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; u.sc = b.dataset.s; u.open = {}; u.toasted = 0; o.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          draw();
        },
        code: st => { const ids = Object.keys(st.use.open); const lines = []; RES.forEach(r => ['U', 'S', 'E'].forEach(k => lines.push(`$ ${CMD[r][k].padEnd(26)} # ${r.slice(0, 3).toUpperCase()} ${k}`))); return code('Linux USE checklist (a few of the tools)', lines, ids.map(id => { const [r, k] = id.split('.'); return RES.indexOf(r) * 3 + ['U', 'S', 'E'].indexOf(k); }), 'sh'); },
        panel: st => { const sc = SCEN[st.use.sc]; return { title: 'Mystery: ' + sc.n, rows: RES.map(r => ({ k: r, v: ['U', 'S', 'E'].map(k => st.use.open[r + '.' + k] ? ['ok', 'hm', '✗'][sc.v[r][k][1]] : '·').join(' '), hl: ['U', 'S', 'E'].some(k => st.use.open[r + '.' + k] && sc.v[r][k][1] === 2) })), foot: 'Columns: U S E. Gregg\'s full checklist also covers GPUs, interconnects, file descriptors and locks.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Reading vmstat and iostat', tag: 'Play',
        body: `<p><code>vmstat 1</code> is the one-line health check: <b>r</b> runnable threads (more than your CPUs = CPU saturation), <b>b</b> blocked in I/O, <b>si/so</b> swapping, and CPU split into <b>us sy id wa</b>. <code>iostat -x</code> adds per-disk <b>%util</b>, queue size (<b>aqu-sz</b>) and wait times.</p>
               <p>Switch loads on and off; read the columns.</p>`,
        note: ['Load average', 'Linux load average counts runnable <i>and</i> uninterruptible (D state, usually disk) threads, so a high load can mean a slow disk, not a busy CPU.'],
        scene(api) {
          const st = api.st, ld = st.ld; const rows = []; let cur = sysModel(ld);
          const head = ['procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------', ' r  b    swpd    free   buff   cache   si   so    bi    bo   in   cs us sy id wa st'];
          const line = m => `${pad(m.r, 2)} ${pad(m.b, 2)} ${pad(m.swpd, 7)} ${pad(m.free, 7)} ${pad(60212, 6)} ${pad(2213344, 7)} ${pad(m.si, 4)} ${pad(m.so, 4)} ${pad(m.bi, 5)} ${pad(m.bo, 5)} ${pad(m.inr, 4)} ${pad(m.cs, 4)} ${pad(m.us, 2)} ${pad(m.sy, 2)} ${pad(m.id, 2)} ${pad(m.wa, 2)}  0`;
          const draw = () => {
            const m = cur;
            let s = '';
            s += term(10, 10, 670, 170, [['$ vmstat 1', 'p'], ...head.map(h => [h, 'ki-tc']), ...rows.slice(-6)], 'vmstat');
            // highlight columns by drawing markers under the terminal
            const cw = 6.95, colX = c => 20 + c * cw;
            const marks = [[0, 2, 'r', m.r > m.ncpu], [3, 2, 'b', m.b > 0], [40, 9, 'si so', m.si > 0], [78, 2, 'wa', m.wa > 10], [69, 2, 'us', m.us > 80]];
            marks.forEach(([c, n, lab, bad]) => { s += R(colX(c) - 2, 184, n * cw + 4, 18, bad ? 'bad' : 'alt', 4) + T(colX(c) + n * cw / 2, 197, lab, bad ? 'ki-w' : 'ki-s', 'middle', 'style="font-size:10px"'); });
            const io = [['$ iostat -x 1   (some columns omitted)', 'p'], ['Device   r/s     w/s  wkB/s  w_await  aqu-sz  %util', 'ki-tc'], [`nvme0n1 ${pad(m.bi > 100 ? 40 : 1, 4)} ${pad(m.bo > 100 ? 1450 : 3, 7)} ${pad(m.bo, 6)} ${pad(m.wawait.toFixed(1), 8)} ${pad(m.aqu.toFixed(2), 7)} ${pad(m.util.toFixed(1), 6)}`, m.util > 80 ? 'ki-ty' : 'ki-tt']];
            s += term(10, 214, 400, 100, io, 'iostat');
            s += term(420, 214, 260, 100, [['$ uptime', 'p'], [`load average: ${m.load.toFixed(2)}, ${(m.load * 0.8).toFixed(2)}, ${(m.load * 0.5).toFixed(2)}`, m.load > m.ncpu ? 'ki-ty' : 'ki-tt'], ['4 CPUs', 'ki-tc']], 'uptime');
            // diagnosis
            const dx = [];
            if (m.r > m.ncpu) dx.push(`r = ${m.r} > ${m.ncpu} CPUs: CPU saturated`);
            if (m.si + m.so > 0) dx.push('si/so > 0: swapping, memory is short');
            if (m.util > 90 && m.aqu > 2) dx.push(`%util ${m.util}, queue ${m.aqu.toFixed(0)}: disk saturated`);
            if (m.wa > 10) dx.push(`wa ${m.wa}%: CPUs idle, waiting on I/O`);
            if (!dx.length) dx.push('all quiet: id is high, no queues, no swapping');
            s += R(10, 326, 670, 26 + dx.length * 20, dx.length > 1 || m.r > m.ncpu ? 'badsoft' : 'acc', 10);
            dx.forEach((d, i) => s += T(26, 346 + i * 20, '• ' + d, 'ki-t', 'start'));
            api.svg(SVG(W, 420, s));
          };
          const tick = () => { cur = sysModel(ld); rows.push(line(cur)); if (rows.length > 20) rows.shift(); draw(); api.refresh(); };
          every(api, tick, 1000);
          const o = over(api, [['cpu', 'CPU hogs'], ['disk', 'disk writer'], ['mem', 'memory pressure']].map(([k, n]) => `<button class="sbtn ${ld[k] ? 'pri' : ''}" data-k="${k}">${ld[k] ? '☑' : '☐'} ${n}</button>`).join(''));
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; ld[k] = !ld[k]; b.textContent = (ld[k] ? '☑ ' : '☐ ') + b.textContent.slice(2); b.classList.toggle('pri', ld[k]); tick(); });
          for (let i = 0; i < 3; i++) rows.push(line(sysModel(ld)));
          draw();
        },
        code: st => code('What each column means', ['# vmstat 1', '# r    runnable (running + waiting for CPU)', '# b    blocked in uninterruptible sleep', '# si/so  KB/s swapped in / out', '# bi/bo  blocks in / out (I/O)', '# in cs  interrupts, context switches /s', '# us sy  user / kernel CPU %', '# id wa  idle / idle-waiting-for-I/O %', '# st   stolen by the hypervisor', '', '# iostat -x', '# aqu-sz   average queue length', '# w_await  ms per write, incl. queueing', '# %util    time the device was busy'], [st.ld.cpu ? 1 : -1, st.ld.mem ? 3 : -1, st.ld.disk ? 11 : -1, st.ld.disk ? 13 : -1].filter(x => x >= 0), 'sh'),
        panel: st => ({ title: 'Load', rows: [{ k: 'CPU hogs', v: st.ld.cpu ? 'on' : 'off' }, { k: 'Disk writer', v: st.ld.disk ? 'on' : 'off' }, { k: 'Memory pressure', v: st.ld.mem ? 'on' : 'off' }], foot: 'Readings are simulated but follow real vmstat/iostat column layouts. <code>top</code> shows the same CPU split on its <code>%Cpu(s)</code> line.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'perf stat: counting cycles', tag: 'Play',
        body: `<p>The CPU has <b>hardware performance counters</b>. <code>perf stat</code> reads them: <b>cycles</b>, <b>instructions</b>, and their ratio <b>IPC</b> (instructions per cycle), plus <b>cache misses</b>. Two programs sum the same 64 MiB matrix with the same instructions. One is 24× slower.</p>
               <p>Run both and compare the counters.</p>`,
        note: ['Rule of thumb', 'IPC above ~1 usually means compute-bound; IPC far below 1 means the CPU is mostly waiting on memory. Recall <a class="ki-a" href="../computer/index.html#/cache">caches</a>: a 64-byte line holds 16 ints.'],
        scene(api) {
          const st = api.st, ps = st.ps; let t0 = 0, runFor = null;
          const N = 16;
          const draw = now => {
            const p = PS[ps.prog], f = runFor ? Math.min(1, (now - t0) / (ps.prog === 'rows' ? 1600 : 4800)) : (ps.done[ps.prog] ? 1 : 0);
            if (runFor && f >= 1) { ps.done[ps.prog] = true; runFor = null; api.refresh(); api.toast(ps.prog === 'rows' ? 'IPC 2.4: the CPU is busy computing' : 'IPC 0.1: nine cycles in ten are spent waiting for memory'); }
            let s = T(20, 24, 'matrix in memory (row-major)', 'ki-s', 'start');
            const cells = Math.floor(f * N * N), cs = 15;
            for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
              const k = ps.prog === 'rows' ? i * N + j : j * N + i, done = k < cells, cur = k === cells && f < 1;
              const missed = ps.prog === 'rows' ? j % 4 === 0 : true;
              s += `<rect x="${20 + j * cs}" y="${34 + i * cs}" width="${cs - 2}" height="${cs - 2}" rx="2" style="fill:${cur ? 'var(--on)' : done ? (missed ? 'var(--bad)' : 'var(--accent)') : 'var(--panel2)'}"/>`;
            }
            for (let i = 0; i < N; i++) for (let j = 0; j < N; j += 4) s += `<rect x="${20 + j * cs - 1}" y="${34 + i * cs - 1}" width="${4 * cs}" height="${cs}" rx="3" style="fill:none;stroke:var(--line);stroke-width:1"/>`;
            s += T(20, 34 + N * cs + 18, 'boxes = 64-byte cache lines (4 cells here)', 'ki-s', 'start');
            s += R(20, 34 + N * cs + 28, 12, 12, 'bad', 2) + T(38, 34 + N * cs + 38, 'miss', 'ki-s', 'start') + R(90, 34 + N * cs + 28, 12, 12, 'full', 2) + T(108, 34 + N * cs + 38, 'hit', 'ki-s', 'start');
            // counters
            const x0 = 290;
            s += T(x0, 24, p.desc, 'ki-b', 'start', 'style="font-size:12.5px"');
            const rows = [['cycles', p.cyc], ['instructions', p.ins], ['cache-misses', p.miss]];
            rows.forEach(([k, v], i) => { const y = 44 + i * 52; s += R(x0, y, 384, 44, 'alt', 8) + T(x0 + 14, y + 27, k, 'ki-m', 'start') + T(x0 + 370, y + 29, fmt(v * f), 'ki-h', 'end', 'style="font-family:var(--mono);font-size:16px"'); });
            const ipc = f > 0 ? p.ins / p.cyc : 0;
            s += R(x0, 204, 186, 64, ps.done[ps.prog] ? (ipc > 1 ? 'full' : 'bad') : 'alt', 10) + T(x0 + 93, 228, 'IPC', ps.done[ps.prog] ? 'ki-wb' : 'ki-s') + T(x0 + 93, 256, f > 0 ? ipc.toFixed(2) : '—', ps.done[ps.prog] ? 'ki-wb' : 'ki-h', 'middle', 'style="font-size:22px"');
            s += R(x0 + 198, 204, 186, 64, 'alt', 10) + T(x0 + 291, 228, 'time', 'ki-s') + T(x0 + 291, 256, f > 0 ? (p.ms * f).toFixed(1) + ' ms' : '—', 'ki-h', 'middle', 'style="font-size:20px"');
            const both = ps.done.rows && ps.done.cols;
            s += R(x0, 282, 384, 46, both ? 'acc' : 'ghost', 10) + T(x0 + 192, 310, both ? `same instructions, ${(PS.cols.ms / PS.rows.ms).toFixed(0)}× the time: ${fmt(PS.cols.miss / 1e6)}M vs ${(PS.rows.miss / 1e6).toFixed(1)}M misses` : 'run both programs to compare', both ? 'ki-b' : 'ki-s', 'middle', 'style="font-size:12px"');
            api.svg(SVG(W, 360, s));
          };
          anim(api, now => draw(now));
          const o = over(api, `<button class="sbtn ${ps.prog === 'rows' ? 'pri' : ''}" data-p="rows">▶ perf stat ./sum rows</button><button class="sbtn ${ps.prog === 'cols' ? 'pri' : ''}" data-p="cols">▶ perf stat ./sum cols</button>`);
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ps.prog = b.dataset.p; ps.done[ps.prog] = false; o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('pri', x === b)); t0 = performance.now(); runFor = ps.prog; api.refresh(); });
        },
        code: st => { const p = PS[st.ps.prog], d = st.ps.done[st.ps.prog]; return code('sum.c + perf stat output', [['#define N 4096   // 4096² ints: 64 MiB', 'c'], ['int m[N][N];', 'c'], ['long sum = 0;', 'c'], ['for (int i = 0; i < N; i++)', 'c'], ['    for (int j = 0; j < N; j++)', 'c'], [st.ps.prog === 'rows' ? '        sum += m[i][j];   // rows' : '        sum += m[j][i];   // cols', 'c'], ['', 'txt'],
          [`$ perf stat -e cycles,instructions,cache-misses ${p.n}`, 'sh'], ['', 'txt'], [d ? ` ${pad(fmt(p.cyc), 15)}      cycles` : '   (running…)', 'txt'], [d ? ` ${pad(fmt(p.ins), 15)}      instructions  #  ${(p.ins / p.cyc).toFixed(2)}  insn per cycle` : '', 'txt'], [d ? ` ${pad(fmt(p.miss), 15)}      cache-misses` : '', 'txt'], [d ? `   ${(p.ms / 1000).toFixed(9)} seconds time elapsed` : '', 'txt']], [5, 10]); },
        panel: st => ({ title: 'Counters', rows: Object.entries(PS).map(([k, p]) => ({ k: p.n, sub: st.ps.done[k] ? 'IPC ' + (p.ins / p.cyc).toFixed(2) : 'not run', v: st.ps.done[k] ? p.ms + ' ms' : '—', hl: st.ps.prog === k })), foot: 'Numbers are illustrative of a typical laptop. Try it: <code>perf stat -e cycles,instructions,cache-misses ./prog</code>.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Sampling stacks into a flame graph', tag: 'Play',
        body: `<p>A <b>sampling profiler</b> interrupts the program about 99 times a second and records the whole call <b>stack</b>. Count identical stacks, then draw a <b>flame graph</b>: each box is a function, its width is the share of samples it appeared in, and its callers sit beneath it. Wide boxes are where time goes.</p>
               <p>Record, then click a box to zoom.</p>`,
        note: ['Why 99 Hz?', 'Not 100: sampling at exactly the same rate as a periodic task could catch it every time (or never). <code>perf record -F 99</code> avoids lock-step with timers.'],
        scene(api) {
          const st = api.st, fg = st.fg; let flash = 0, rec = 0, tmr = null;
          const draw = () => {
            let s = '';
            // current stack (changes over time)
            const fr = fg.cur.split(';');
            s += T(20, 22, 'the program, right now', 'ki-s', 'start');
            fr.forEach((f, i) => { const y = 170 - i * 24; s += `<rect x="20" y="${y}" width="200" height="21" rx="3" style="fill:${fcol(f)};stroke:${performance.now() - flash < 160 ? 'var(--bad)' : 'none'};stroke-width:2.5"/>` + `<text x="28" y="${y + 15}" style="font:600 11px var(--mono);fill:#2a1a0a">${esc(f)}</text>`; });
            s += T(120, 210, 'stack grows up ↑', 'ki-s');
            // folded output
            const lines = Object.entries(fg.fold).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => [`${k.replace(/^main;/, '…;')} ${v}`, k === fg.last ? 'ki-ty' : 'ki-tt']);
            s += term(236, 14, 444, 196, lines.length ? lines : [['# folded stacks appear here: "a;b;c count"', 'ki-tc']], `samples: ${fg.n}`);
            // flame graph
            const tree = buildTree(fg.fold);
            s += T(20, 236, fg.n ? 'flame graph (click a box to zoom, click a grey bar to zoom out)' : 'flame graph: record some samples first', 'ki-s', 'start');
            if (fg.n) s += flame(tree, 20, 244, 660, 176, fg.zoom, 'f:');
            api.svg(SVG(W, 430, s));
          };
          const sample = () => { fg.fold[fg.cur] = (fg.fold[fg.cur] || 0) + 1; fg.n++; fg.last = fg.cur; flash = performance.now(); };
          every(api, () => { if (Math.random() < 0.35) fg.cur = pick(PROG); if (rec > 0) { rec--; sample(); if (rec % 8 === 0) api.refresh(); if (!rec) api.toast('99 samples ≈ one second of CPU time'); } draw(); }, 45);
          onId(api, id => { if (!id.startsWith('f:')) return; const p = id.slice(2); fg.zoom = p ? p.split(';') : []; draw(); api.refresh(); });
          const o = over(api, `<button class="sbtn pri" data-a="r">● perf record 1 s (99 Hz)</button><button class="sbtn" data-a="s">Take 1 sample</button><button class="sbtn" data-a="x">Clear</button>`);
          o.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (a === 'r') rec += 99; if (a === 's') { sample(); api.refresh(); } if (a === 'x') { fg.fold = {}; fg.n = 0; fg.zoom = []; rec = 0; api.refresh(); } draw(); });
          draw();
        },
        code: st => code('Record → fold → draw', ['$ perf record -F 99 -g -p $(pidof server) \\', '      -- sleep 10', '$ perf script > out.perf', '', '# Brendan Gregg\'s FlameGraph scripts:', '$ stackcollapse-perf.pl out.perf > out.folded', '$ flamegraph.pl out.folded > flame.svg', '', '# out.folded: one line per unique stack', ...Object.entries(st.fg.fold).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k.split(';').slice(-2).join(';')} ${v}`)], [5, 6], 'sh'),
        panel: st => { const tree = buildTree(st.fg.fold), z = st.fg.zoom, node = findNode(tree, z) || tree; const kids = Object.values(node.ch).sort((a, b) => b.v - a.v).slice(0, 4); return { title: z.length ? z[z.length - 1] : 'all samples', rows: [{ k: 'Samples', v: node.v, hl: true }, { k: 'Share of total', v: pct(node.v, tree.v) }, ...kids.map(c => ({ k: '↳ ' + c.n, v: pct(c.v, tree.v) }))], foot: 'Left-to-right order is alphabetical, not time. Only width matters.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Off-CPU time: where waiting hides', tag: 'Play',
        body: `<p>A CPU profiler only sees a thread while it <b>runs</b>. This request takes 100 ms, but only 18 ms are on-CPU; the rest it's <b>blocked</b>: on a disk read, a mutex, the database. <b>Off-CPU analysis</b> records the stack each time a thread blocks, weighted by how long it slept.</p>
               <p>Play the request and switch views.</p>`,
        note: ['Tools', '<code>offcputime-bpfcc -p PID 10</code> (bcc, eBPF on the scheduler\'s switch event) prints folded off-CPU stacks, ready for <code>flamegraph.pl</code>. <code>perf sched</code> and <code>perf trace</code> help too.'],
        scene(api) {
          const st = api.st, of = st.off; let t0 = performance.now();
          const total = REQ.reduce((a, b) => a + b.ms, 0);
          const draw = now => {
            const tt = ((now - t0) / 30) % (total + 20);
            let s = T(20, 22, 'one 100 ms request, thread by thread state', 'ki-s', 'start');
            let x = 20; const sc = 650 / total;
            REQ.forEach(r => {
              const w = r.ms * sc, act = tt >= (x - 20) / sc && tt < (x - 20) / sc + r.ms;
              s += R(x, 32, w - 2, 44, r.on ? (act ? 'hot' : 'full') : (act ? 'on' : 'badsoft'), 6) + T(x + w / 2, 52, r.lab, r.on ? 'ki-w' : 'ki-t', 'middle', 'style="font-size:11px"') + T(x + w / 2, 68, r.ms + ' ms', r.on ? 'ki-w' : 'ki-s', 'middle', 'style="font-size:10px"');
              x += w;
            });
            s += L(20 + Math.min(tt, total) * sc, 26, 20 + Math.min(tt, total) * sc, 82, 'acc');
            s += R(20, 92, 14, 14, 'full', 3) + T(40, 104, 'on-CPU 18 ms', 'ki-s', 'start') + R(150, 92, 14, 14, 'badsoft', 3) + T(170, 104, 'off-CPU (blocked) 82 ms', 'ki-s', 'start');
            const fold = {}; REQ.filter(r => (of.view === 'on') === r.on).forEach(r => fold[r.st] = r.ms);
            const tree = buildTree(fold);
            s += T(20, 136, of.view === 'on' ? 'ON-CPU flame graph (perf record): 18 ms. "Nothing looks slow."' : 'OFF-CPU flame graph (offcputime): 82 ms of waiting, by stack', 'ki-b', 'start', 'style="font-size:12.5px"');
            s += flame(tree, 20, 146, 650, 190, of.zoom, 'o:', n => /lock|futex|io_schedule/.test(n));
            api.svg(SVG(W, 350, s));
          };
          anim(api, now => draw(now));
          onId(api, id => { if (!id.startsWith('o:')) return; const p = id.slice(2); of.zoom = p ? p.split(';') : []; api.refresh(); });
          const o = over(api, `<button class="sbtn ${of.view === 'on' ? 'pri' : ''}" data-v="on">On-CPU view</button><button class="sbtn ${of.view === 'off' ? 'pri' : ''}" data-v="off">Off-CPU view</button>`);
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; of.view = b.dataset.v; of.zoom = []; o.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('pri', x === b)); api.refresh(); if (of.view === 'off') api.toast('The mutex wait is the biggest box: 40 ms'); });
        },
        code: st => code(st.off.view === 'on' ? 'On-CPU profile' : 'Off-CPU profile (eBPF)', st.off.view === 'on'
          ? ['$ perf record -F 99 -g -p PID -- sleep 10', '$ perf report --stdio --no-children', '  44%  render', '  33%  parse_request', '  22%  compress', '', '# all of it adds up to 18 ms per request;', '# the other 82 ms are invisible here']
          : ['$ sudo offcputime-bpfcc -f -p PID 10 \\', '      > off.folded', '$ flamegraph.pl --color=io \\', '      --countname=us off.folded > off.svg', '', '# folded lines are weighted by time blocked:', '…;update_cache;pthread_mutex_lock;', '   __lll_lock_wait;futex_wait;schedule 40000', '…;load_template;read;ksys_read;', '   ext4_file_read_iter;io_schedule 30000'], [], 'sh'),
        panel: st => ({ title: 'Where the 100 ms go', rows: REQ.map(r => ({ k: r.lab, sub: r.on ? 'on-CPU' : 'blocked', v: r.ms + ' ms', hl: !r.on && r.ms >= 30 })), foot: 'Wall-clock time = on-CPU + off-CPU. You need both views to see it all.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'The cost of watching: strace vs ftrace vs eBPF', tag: 'Play',
        body: `<p>Tracing isn't free. <b>strace</b> uses <code>ptrace</code>: the program <b>stops</b> at every syscall while another process inspects it, two context switches each time. <b>ftrace</b> and <code>perf trace</code> write events into a kernel ring buffer. <b>eBPF</b> can aggregate in the kernel and copy nothing per event.</p>
               <p>Trace <code>dd bs=1</code> (2 million syscalls) with each tool.</p>`,
        note: ['In production', 'Never casually strace a busy production process: it can slow it down 100× or more. Prefer <code>perf trace</code>, bpftrace or <code>strace --seccomp-bpf</code> filtering just the syscalls you need.'],
        scene(api) {
          const st = api.st, tr = st.tr; let dots = [], last = 0, acc = 0;
          const draw = now => {
            const tool = TOOLS[tr.tool], per = BASE + tool.x, dt = Math.min(60, now - (last || now)); last = now;
            acc += dt / (per * 18); while (acc > 1) { acc--; dots.push({ p: 0 }); }
            let s = '';
            s += R(16, 20, 160, 54, 'dark', 10) + T(96, 44, 'dd if=/dev/zero', 'ki-w') + T(96, 62, 'bs=1 count=1M', 'ki-w');
            s += L(16, 96, 674, 96, 'dash thin', 'style="stroke:var(--ink3)"') + T(20, 112, 'kernel', 'ki-s', 'start') + T(20, 90, 'user', 'ki-s', 'start');
            s += R(250, 120, 180, 50, 'alt', 10) + T(340, 142, 'read() / write()', 'ki-m') + T(340, 160, 'syscall handler', 'ki-s');
            if (tr.tool === 'strace') s += R(500, 20, 160, 54, 'on', 10) + T(580, 44, 'strace process', 'ki-b', 'middle', 'style="font-size:12px"') + T(580, 62, 'PTRACE_SYSCALL', 'ki-s');
            if (tr.tool === 'bpf') s += R(500, 120, 160, 50, 'acc', 10) + T(580, 142, 'BPF map', 'ki-b', 'middle', 'style="font-size:12px"') + T(580, 160, '@[syscall] = count()', 'ki-s');
            if (tr.tool === 'ftrace' || tr.tool === 'ptrace') s += R(500, 120, 160, 50, 'acc', 10) + T(580, 142, 'trace ring buffer', 'ki-b', 'middle', 'style="font-size:12px"') + T(580, 160, 'one record per event', 'ki-s');
            dots.forEach(d => {
              d.p += dt / (tr.tool === 'strace' ? 2400 : 900);
              let x, y;
              if (tr.tool === 'strace') { const q = d.p; if (q < 0.25) { x = 176 + q * 4 * 120; y = 47 + q * 4 * 98; } else if (q < 0.5) { x = 296 + (q - 0.25) * 4 * 260; y = 145 - (q - 0.25) * 4 * 98; } else if (q < 0.75) { x = 556 - (q - 0.5) * 4 * 260; y = 47 + (q - 0.5) * 4 * 98; } else { x = 296 - (q - 0.75) * 4 * 120; y = 145 - (q - 0.75) * 4 * 98; } }
              else { const q = d.p; if (q < 0.5) { x = 176 + q * 2 * 164; y = 47 + q * 2 * 98; } else { x = 340 - (q - 0.5) * 2 * 164; y = 145 - (q - 0.5) * 2 * 98; } if (tr.tool !== 'none' && q > 0.45 && q < 0.55) { x = 340 + (0.05 - Math.abs(q - 0.5)) * 2400; y = 145; } }
              s += `<circle cx="${x}" cy="${y}" r="4" style="fill:var(--on)"/>`;
            });
            dots = dots.filter(d => d.p < 1).slice(-60);
            // bars: total run time for 2M syscalls
            s += T(20, 206, 'time to finish 2,000,000 syscalls (illustrative per-syscall costs)', 'ki-s', 'start');
            const mx = (BASE + TOOLS.strace.x) * NSYS / 1e6, X = v => Math.max(3, Math.sqrt(v / mx) * 380);
            Object.entries(TOOLS).forEach(([k, t], i) => {
              const y = 218 + i * 34, sec = (BASE + t.x) * NSYS / 1e6;
              s += `<g data-id="${k}">` + T(130, y + 18, t.n, tr.tool === k ? 'ki-b' : 'ki-t', 'end') + R(140, y, 380, 26, 'alt', 5) + R(140, y, X(sec), 26, tr.tool === k ? 'hot' : k === 'strace' ? 'bad' : 'full', 5) + T(140 + X(sec) + 8, y + 18, `${sec < 1 ? sec.toFixed(2) : sec.toFixed(1)} s` + (k === 'none' ? '' : `  (${(sec / (BASE * NSYS / 1e6)).toFixed(1)}×)`), 'ki-m', 'start') + '</g>';
            });
            s += T(345, 400, esc(tool.how), 'ki-t');
            api.svg(SVG(W, 412, s));
          };
          anim(api, now => draw(now));
          onId(api, k => { tr.tool = k; api.refresh(); });
          const o = over(api, Object.entries(TOOLS).map(([k, t]) => `<button class="sbtn ${tr.tool === k ? 'pri' : ''}" data-t="${k}">${t.n}</button>`).join(''));
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tr.tool = b.dataset.t; o.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('pri', x === b)); api.refresh(); });
        },
        code: st => {
          const C = {
            none: ['$ time dd if=/dev/zero of=/dev/null bs=1 count=1M', 'real    0m0.5s'],
            strace: ['$ strace -c dd if=/dev/zero of=/dev/null \\', '      bs=1 count=1M', '% time     seconds  usecs/call     calls    errors syscall', '------ ----------- ----------- --------- --------- -------', ' 50.21    2.061377           1   1048579           read', ' 49.79    2.044103           1   1048578           write', '# the table is cheap; the stops are not:', '# wall time grows from 0.5 s to ~40 s'],
            ptrace: ['$ sudo perf trace -s dd if=/dev/zero \\', '      of=/dev/null bs=1 count=1M', '# per-syscall summary from tracepoints,', '# no ptrace stops'],
            ftrace: ['$ cd /sys/kernel/tracing', '$ echo 1 > events/syscalls/sys_enter_read/enable', '$ cat trace_pipe', '  dd-4242 [002] 1234.56: sys_read(fd: 0, …)', '# or: trace-cmd record -e syscalls'],
            bpf: ['$ sudo bpftrace -e \'tracepoint:raw_syscalls:sys_enter', '    /comm == "dd"/ { @[args->id] = count(); }\'', '^C', '@[1]: 1048578      # write', '@[0]: 1048579      # read'],
          };
          return code('Tracing ' + TOOLS[st.tr.tool].n, C[st.tr.tool], [0], 'sh');
        },
        panel: st => { const t = TOOLS[st.tr.tool], sec = (BASE + t.x) * NSYS / 1e6; return { title: t.n, rows: [{ k: 'Extra cost per syscall', v: t.x ? '+' + t.x + ' µs' : '0' }, { k: 'Total run time', v: sec.toFixed(2) + ' s', hl: true }, { k: 'Slowdown', v: (sec / (BASE * NSYS / 1e6)).toFixed(1) + '×' }], foot: 'Costs are illustrative orders of magnitude. The ranking (strace ≫ perf trace > ftrace ≈ eBPF) is what measurements show.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Deep dive: find the hidden bottleneck', tag: 'Deep dive',
        body: `<p>A web service tops out at 4,000 requests/s with every core at 100%. Here is its CPU flame graph. Look for <b>wide plateaus</b>: functions that are wide at the top have no children, so they burn the CPU themselves. Two are suspicious. Click them, then apply the fixes.</p>`,
        note: ['Plateaus', '<code>pthread_spin_lock</code> burning CPU means threads are spinning on a shared lock (a global metrics counter here). <code>__memmove_avx_unaligned_erms</code> is glibc\'s memcpy: someone copies a big buffer per request.'],
        scene(api) {
          const st = api.st, sv = st.sv;
          const draw = () => {
            const f = svc(sv.fix), tree = buildTree(f), rps = Math.round(4000 * buildTree(svc({})).v / tree.v);
            let s = R(16, 12, 300, 54, 'dark', 10) + T(30, 36, 'throughput', 'ki-w', 'start') + T(300, 52, `${fmt(rps)} req/s`, 'ki-wb', 'end', 'style="font-size:22px"');
            s += R(330, 12, 344, 54, 'alt', 10) + T(344, 34, sv.sel ? sv.sel.split(';').pop() : 'click a box', 'ki-b', 'start', 'style="font-size:12.5px"');
            if (sv.sel) { const n = findNode(tree, sv.sel.split(';')); s += T(344, 54, n ? `${pct(n.v, tree.v)} of all CPU samples` + (n && !Object.keys(n.ch).length ? ' · self time (a plateau)' : '') : 'gone after the fix', 'ki-s', 'start'); }
            s += flame(tree, 16, 80, 658, 230, sv.zoom, 'v:', n => n === 'pthread_spin_lock' || n.startsWith('__memmove'));
            api.svg(SVG(W, 322, s));
          };
          onId(api, id => { if (!id.startsWith('v:')) return; const p = id.slice(2); sv.sel = p || null; const node = findNode(buildTree(svc(sv.fix)), p ? p.split(';') : []); if (node && Object.keys(node.ch).length) sv.zoom = p ? p.split(';') : []; if (!p) sv.zoom = []; draw(); api.refresh(); });
          const o = over(api, `<button class="sbtn ${sv.fix.lock ? 'pri' : ''}" data-f="lock">${sv.fix.lock ? '☑' : '☐'} per-thread counters</button><button class="sbtn ${sv.fix.copy ? 'pri' : ''}" data-f="copy">${sv.fix.copy ? '☑' : '☐'} writev, no copy</button><button class="sbtn" data-f="z">Zoom out</button>`);
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return; const k = b.dataset.f;
            if (k === 'z') { sv.zoom = []; draw(); return; }
            sv.fix[k] = !sv.fix[k]; b.textContent = (sv.fix[k] ? '☑ ' : '☐ ') + b.textContent.slice(2); b.classList.toggle('pri', sv.fix[k]); sv.zoom = [];
            const rps = Math.round(4000 * buildTree(svc({})).v / buildTree(svc(sv.fix)).v); if (sv.fix[k]) api.toast(`Now ${fmt(rps)} req/s`);
            draw(); api.refresh();
          });
          draw();
        },
        code: st => st.sv.fix.lock || (st.sv.sel || '').includes('metrics')
          ? code('The hidden lock, and its fix', ['// before: every request, every thread', 'void metrics_inc(int id) {', '    pthread_spin_lock(&g_lock);', '    g_counts[id]++;', '    pthread_spin_unlock(&g_lock);', '}', '', '// after: per-thread counters,', '// summed only when someone reads them', '_Thread_local long my_counts[NMETRICS];', 'void metrics_inc(int id) {', '    my_counts[id]++;    // no sharing', '}'], st.sv.fix.lock ? [9, 11] : [2])
          : code('The hidden copy, and its fix', ['// before: build one big buffer', 'memcpy(out + hdr_len, body, body_len);', 'write(fd, out, hdr_len + body_len);', '', '// after: hand the kernel both pieces', 'struct iovec iov[2] = {', '    { hdr,  hdr_len  },', '    { body, body_len },', '};', 'writev(fd, iov, 2);   // no user copy'], st.sv.fix.copy ? [5, 9] : [1]),
        panel: st => { const tree = buildTree(svc(st.sv.fix)); const g = n => { const x = findNode(tree, n.split(';')); return x ? pct(x.v, tree.v) : '0%'; }; return { title: 'Profile', rows: [{ k: 'pthread_spin_lock', v: g('main;worker;handle_request;metrics_inc;pthread_spin_lock'), hl: !st.sv.fix.lock }, { k: 'memmove (memcpy)', v: g('main;worker;handle_request;build_response;copy_body;__memmove_avx_unaligned_erms'), hl: !st.sv.fix.copy }, { k: 'Throughput', v: fmt(Math.round(4000 * buildTree(svc({})).v / tree.v)) + ' req/s' }], foot: 'Fewer samples per request = more requests per second on the same cores.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Start broad (USE, vmstat), count (perf stat), sample (perf record, flame graphs), look at waiting (off-CPU), and pick a tracer that won't distort what you measure. Click a tool to recall what it answers. That completes the Operating Systems course.</p>`,
        quiz: [
          { q: 'vmstat shows <code>r = 23</code> on an 8-CPU machine. What does that mean?', o: ['23 processes are blocked on disk', '23 threads want to run: the CPUs are saturated', '23% CPU usage', 'Memory is swapping'], a: 1, why: 'r counts runnable threads; more than the CPU count means work is queueing for CPU.' },
          { q: 'Two programs run the same instructions; one has IPC 2.4, the other 0.1. The likely cause?', o: ['A different compiler', 'Cache misses: the slow one waits on memory', 'More system calls', 'Floating point'], a: 1, why: 'Low IPC with the same instruction count means stalled cycles, usually memory.' },
          { q: 'Why can strace slow a program down so much?', o: ['It recompiles the program', 'Each syscall stops the process and switches to the strace process (ptrace)', 'It disables caches', 'It runs in a VM'], a: 1, why: 'Two context switches and register inspection per syscall. In-kernel tracers avoid that.' },
        ],
        scene(api) {
          const st = api.st;
          const parts = { use: 'USE / vmstat: which resource?', stat: 'perf stat: cycles, IPC, misses', rec: 'perf record: where on-CPU time goes', off: 'offcputime: where waiting goes', bpf: 'eBPF / ftrace: cheap tracing' };
          const draw = () => {
            Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.4, 13.4, 5.2, 0.4, { cls: 'board' });
            const B = [['use', 0, 'USE'], ['stat', 2.6, 'STAT'], ['rec', 5.2, 'FLAME'], ['off', 7.8, 'OFF-CPU'], ['bpf', 10.4, 'eBPF']];
            B.forEach(([id, x, lab], i) => s += Iso.box(x, 0, 0, 2.2, 4, st.rc === id ? 1.6 : 0.5 + i * 0.2, { cls: 'click' + (st.rc === id ? ' on' : ''), id, extra: Iso.textL(x + 1.1, 4, 0.3, lab, 'big', 11) }));
            if (st.rc) { const b = B.find(q => q[0] === st.rc); s += Iso.pill(b[1] + 1.1, 2, 1.6, parts[st.rc], 'acc', 100); }
            api.svg(Iso.svg(s, 40, 560, 360));
          };
          onId(api, id => { st.rc = id; draw(); });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'USE method', sub: 'utilization, saturation, errors', v: 'triage' }, { k: 'vmstat / iostat', sub: 'r, b, si/so, %util, aqu-sz', v: 'read' }, { k: 'perf stat', sub: 'IPC, cache misses', v: 'count' }, { k: 'Flame graphs', sub: 'width = time', v: 'sample' }, { k: 'Off-CPU', sub: 'blocked time by stack', v: 'wait' }, { k: 'Tracer overhead', sub: 'strace ≫ eBPF', v: 'cost' }] }),
      },
    ],
  });
})();
