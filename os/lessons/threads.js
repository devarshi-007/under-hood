// Lesson · Threads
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
  const TC = ['#16867d', '#c97d06', '#4f6fd8', '#c43d70', '#7a5af5', '#3a8f47', '#c8602c', '#2492b0'];

  // ───────── step 3: speedup sim (round-robin threads on cores) ─────────
  function speedSim(cores, threads, serialPct) {
    const W = 24, ser = W * serialPct / 100, par = W - ser, q = 0.25;
    const work = Array.from({ length: threads }, (_, i) => par / threads);
    const lanes = Array.from({ length: cores }, () => []); let t = 0;
    if (ser > 0) { lanes[0].push({ th: -1, s: 0, e: ser }); t = ser; }
    let rr = 0;
    while (work.some(w => w > 1e-9)) {
      const ready = work.map((w, i) => i).filter(i => work[i] > 1e-9), pick = [];
      for (let k = 0; k < ready.length && pick.length < cores; k++) pick.push(ready[(rr + k) % ready.length]);
      rr += cores;
      pick.forEach((th, c) => { const d = Math.min(q, work[th]); work[th] -= d; const ln = lanes[c], last = ln[ln.length - 1]; if (last && last.th === th && Math.abs(last.e - t) < 1e-9) last.e = t + d; else ln.push({ th, s: t, e: t + d }); });
      t += q;
    }
    return { lanes, total: Math.max(ser, ...lanes.map(l => l.length ? l[l.length - 1].e : 0)), W };
  }

  // ───────── step 4: web server sim (1 CPU, requests = cpu 2, io 8, cpu 2) ─────────
  function webSim(nThreads, nReq = 6) {
    const PH = [['cpu', 2], ['io', 8], ['cpu', 2]];
    const th = Array.from({ length: nThreads }, () => ({ req: -1, ph: 0, left: 0 })); let next = 0;
    const segs = []; let t = 0, cpuBusy = 0, done = 0; const fin = [];
    const grab = x => { if (next < nReq) { x.req = next++; x.ph = 0; x.left = PH[0][1]; } else x.req = -2; };
    th.forEach(grab);
    let rrIdx = 0;
    while (done < nReq && t < 400) {
      // pick one cpu-phase thread (round robin) to run this ms
      const cpuReady = th.map((x, i) => i).filter(i => th[i].req >= 0 && PH[th[i].ph][0] === 'cpu');
      let runner = -1;
      if (cpuReady.length) { runner = cpuReady.find(i => i >= rrIdx) ?? cpuReady[0]; }
      th.forEach((x, i) => {
        if (x.req < 0) return;
        const kind = PH[x.ph][0];
        if (kind === 'io' || i === runner) {
          segs.push({ req: x.req, kind, t }); x.left--; if (kind === 'cpu') cpuBusy++;
          if (x.left === 0) { x.ph++; if (x.ph === PH.length) { done++; fin.push(t + 1); grab(x); } else x.left = PH[x.ph][1]; }
        }
      });
      if (runner >= 0) rrIdx = runner + 1;
      t++;
    }
    return { segs, total: t, util: Math.round(100 * cpuBusy / t), nReq };
  }

  // ───────── step 5: threading models ─────────
  const MODELS = { '1:1': 'Each user thread is a kernel thread (Linux NPTL, Windows).', 'N:1': 'All user threads share ONE kernel thread (early Java "green threads", GNU Pth).', 'M:N': 'A runtime multiplexes many user threads over a few kernel threads (Go goroutines).' };

  Course.register({
    id: 'threads',
    state: () => ({ mode: 'thr', nth: 2, tick: 0, jt: -1, jdur: [4, 7, 5], cores: 4, nthr: 4, ser: 10, ss: null, wt: 1, wsim: null, wt0: 0, model: '1:1', blk: false, up: [0, 0, 0, 0], pool: 4, q: [], workers: [], doneT: 0, submitted: 0, ptick: 0, evBlock: false, ev: null }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'One process, many threads', tag: 'Concept',
        body: `<p>A <b>thread</b> is one flow of execution: its own program counter, registers and <b>stack</b>. A process can have several threads, and they all <b>share</b> its address space: the same code, globals, heap and open files.</p>
               <p>Compare two processes with one process running several threads. Watch the PCs move.</p>`,
        note: ['Recap', 'Remember the PCB? Linux actually keeps one <code>task_struct</code> per <b>thread</b>; threads of one process just point at the same <code>mm</code> (memory) and <code>files</code>.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const t = st.tick; let o = '';
            const space = (x, w, label, nth, k0) => {
              o += R(x, 26, w, 360, '', 12) + T(x + 12, 46, label, 'osa-b');
              const segs = [['code', 56, 90, 'alt'], ['globals: int counter', 154, 36, 'on'], ['heap', 198, 50, 'acc']];
              segs.forEach(([n, y, h, c]) => o += R(x + 10, y, w - 20, h, c, 7) + T(x + 20, y + 18, n, 'osa-m', 'start', 'style="font-size:11px"'));
              for (let i = 0; i < 4; i++) o += T(x + 24, 92 + i * 13, ['for (;;) {', '  work();', '  counter++;', '}'][i], 'osa-s', 'start', 'style="font-size:9.5px;white-space:pre"');
              const sw = (w - 20 - (nth - 1) * 6) / nth;
              for (let k = 0; k < nth; k++) {
                const sx = x + 10 + k * (sw + 6), depth = 2 + ((t + k * 3) % 5), col = TC[k0 + k];
                o += R(sx, 262, sw, 116, 'alt', 7) + T(sx + sw / 2, 278, nth > 1 ? `stack T${k0 + k + 1}` : 'stack', 'osa-s', 'middle', 'style="font-size:10px"');
                for (let f = 0; f < depth; f++) o += `<rect x="${sx + 6}" y="${370 - (f + 1) * 15}" width="${sw - 12}" height="12" rx="3" fill="${col}" opacity="${0.55 + f * 0.08}"/>`;
                const line = (t + k * 2) % 4, py = 89 + line * 13;
                o += `<polygon points="${x + w - 12 - k * 14},${py - 6} ${x + w - 12 - k * 14},${py + 6} ${x + w - 22 - k * 14},${py}" fill="${col}"/>`;
              }
              if (st.mode === 'thr' || nth === 1) {
                const wrote = (t % 4) === 2;
                if (wrote) o += `<circle cx="${x + w - 30}" cy="172" r="7" fill="${TC[k0 + (t % nth)]}" class="osa-pop"/>`;
              }
            };
            if (st.mode === 'thr') {
              space(30, 400, 'process 4500 · ONE address space', st.nth, 0);
              o += T(450, 46, 'per-thread registers', 'osa-s');
              for (let k = 0; k < st.nth; k++) {
                const y = 56 + k * 80, col = TC[k];
                o += R(450, y, 230, 70, '', 9) + `<rect x="462" y="${y + 12}" width="12" height="12" rx="3" fill="${col}"/>` + T(482, y + 23, `T${k + 1} · TID ${4500 + k}`, 'osa-b', 'start', 'style="font-size:12.5px"');
                o += T(462, y + 44, `rip = code + ${((st.tick + k * 2) % 4) * 4}`, 'osa-m', 'start', 'style="font-size:11px"') + T(462, y + 60, `rsp → stack T${k + 1}`, 'osa-m', 'start', 'style="font-size:11px"');
              }
            } else { space(30, 310, 'process 4500', 1, 0); space(360, 310, 'process 4501', 1, 1); }
            api.svg(SVG(700, 400, o));
          };
          tm.every(450, () => { st.tick++; draw(); });
          const ov = bar(api, btn('proc', 'Two processes', st.mode === 'proc') + btn('thr', 'One process, threads', st.mode === 'thr') + btn('add', '+ thread') + btn('rm', '− thread'), (b, el, o) => {
            if (b === 'proc' || b === 'thr') { st.mode = b; o.querySelectorAll('[data-b=proc],[data-b=thr]').forEach(x => x.classList.toggle('pri', x.dataset.b === b)); }
            if (b === 'add') { st.mode = 'thr'; st.nth = Math.min(4, st.nth + 1); }
            if (b === 'rm') st.nth = Math.max(1, st.nth - 1);
            draw(); api.refresh();
          });
          ov; draw();
        },
        code: st => code(st.mode === 'thr' ? 'Threads share globals' : 'Processes don’t', st.mode === 'thr' ? ['int counter = 0;           // ONE copy, shared', '', 'void *work(void *arg) {', '    for (;;) counter++;    // every thread', '}                          // sees the same one', '', '$ ls /proc/4500/task', ...[Array.from({ length: st.nth }, (_, k) => 4500 + k).join('  ')]] : ['int counter = 0;', 'fork();                    // now TWO copies', 'for (;;) counter++;        // each its own', '', '$ ls /proc/4500/task', '4500', '$ ls /proc/4501/task', '4501'], 'c', st.mode === 'thr' ? [0, 3] : [1]),
        panel: st => ({ title: st.mode === 'thr' ? `1 process, ${st.nth} thread${st.nth > 1 ? 's' : ''}` : '2 processes', rows: [{ k: 'Address spaces', v: st.mode === 'thr' ? 1 : 2, hl: true }, { k: 'Stacks', v: st.mode === 'thr' ? st.nth : 2 }, { k: 'Register sets', v: st.mode === 'thr' ? st.nth : 2 }, { k: 'Copies of counter', v: st.mode === 'thr' ? 1 : 2 }], foot: 'Shared memory makes threads cheap to talk between, and also easy to corrupt (lesson 7: locks).' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'pthread_create and join', tag: 'Play',
        body: `<p>With POSIX threads, <code>pthread_create()</code> starts a new thread running a function, and <code>pthread_join()</code> waits for one to finish and collects its result.</p>
               <p>Here <code>main</code> splits a sum of 1..300 across three workers. Run it and watch main block in each join.</p>`,
        note: ['Compile', '<code>gcc -O2 sum.c -o sum -pthread</code>. The <code>-pthread</code> flag sets up the thread library and its macros.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const t = st.jt, D = st.jdur, start = [1, 1.5, 2], end = D.map((d, i) => start[i] + d), U = 52, X = v => 120 + v * U;
            let joinT = 2.5; const jEnd = []; end.forEach((e, i) => { joinT = Math.max(joinT, e); jEnd.push(joinT); });
            let o = '';
            for (let s = 0; s <= 10; s++) o += L(X(s), 30, X(s), 300, 'dash') + T(X(s), 318, s, 'osa-s', 'middle');
            // main lane
            o += T(24, 62, 'main', 'osa-b');
            const mainSeg = [[0, 2.5, 'run', 'create ×3'], ...[0, 1, 2].map(i => [i ? jEnd[i - 1] : 2.5, jEnd[i], 'blk', 'join T' + (i + 1)]), [jEnd[2], jEnd[2] + 1, 'run', 'print']];
            mainSeg.forEach(([a, b, k, lab]) => { if (t < a || b - a < 0.01) return; const bb = Math.min(b, t); o += R(X(a), 44, Math.max(2, (bb - a) * U), 30, k === 'run' ? 'teal' : 'ghost', 5) + ((bb - a) * U > 40 ? T(X(a) + 6, 64, lab, k === 'run' ? 'osa-w' : 'osa-s', 'start', 'style="font-size:10px"') : ''); });
            [0, 1, 2].forEach(i => {
              const y = 100 + i * 64;
              o += T(24, y + 18, 'T' + (i + 1), 'osa-b') + T(24, y + 34, [`1..100`, `101..200`, `201..300`][i], 'osa-s', 'start', 'style="font-size:10px"');
              if (t >= start[i]) { const bb = Math.min(end[i], t); o += `<rect x="${X(start[i])}" y="${y}" width="${Math.max(2, (bb - start[i]) * U)}" height="30" rx="5" fill="${TC[i + 1]}"/>`; if (t >= end[i]) o += T(X(end[i]) + 6, y + 20, '= ' + [5050, 15050, 25050][i].toLocaleString('en-US'), 'osa-m'); o += L(X(start[i]), 74, X(start[i]), y, 'acc'); }
              if (t >= jEnd[i]) o += L(X(end[i]), y, X(jEnd[i]), 74, 'on');
            });
            if (t >= 0) o += L(X(Math.min(t, 10)), 26, X(Math.min(t, 10)), 304, 'on');
            o += R(120, 340, 520, 40, 'ink', 8) + T(132, 365, '$ ./sum   ' + (t >= jEnd[2] + 1 ? 'total = 45,150' : ''), 'osa-w');
            api.svg(SVG(700, 392, o));
          };
          const run = () => { tm.clear(); st.jdur = [2 + Math.random() * 4, 2 + Math.random() * 4, 2 + Math.random() * 4].map(v => Math.round(v * 2) / 2); st.jt = 0; tm.every(50, () => { st.jt += 0.06; draw(); api.refresh(); if (st.jt > 10) tm.clear(); }); };
          bar(api, btn('go', '▶ Run (random work times)', true), run);
          draw();
        },
        code: st => { const D = st.jdur, start = [1, 1.5, 2]; let j = 2.5; const jE = D.map((d, i) => (j = Math.max(j, start[i] + d))); const t = st.jt;
          const hl = t < 0 ? [] : t < 2.5 ? [8, 9] : t < jE[0] ? [10, 11] : t < jE[2] ? [11] : [12];
          return code('sum.c', ['#include <pthread.h>', 'long part[3];', 'void *worker(void *arg) {', '    long i = (long)arg, s = 0;', '    for (long n = i*100+1; n <= i*100+100; n++) s += n;', '    part[i] = s;', '    return NULL;', '}', 'pthread_t th[3];', 'for (long i = 0; i < 3; i++) pthread_create(&th[i], NULL, worker, (void *)i);', 'long total = 0;', 'for (int i = 0; i < 3; i++) { pthread_join(th[i], NULL); total += part[i]; }', 'printf("total = %ld\\n", total);'], 'c', hl); },
        panel: st => ({ title: 'Threads', rows: [0, 1, 2].map(i => ({ k: 'T' + (i + 1), sub: 'works ' + st.jdur[i] + ' units', v: st.jt >= [1, 1.5, 2][i] + st.jdur[i] ? 'done' : st.jt >= [1, 1.5, 2][i] ? 'running' : '–', hl: st.jt >= [1, 1.5, 2][i] && st.jt < [1, 1.5, 2][i] + st.jdur[i] })), foot: 'Joining T1 first means main may sleep even if T2 is already done. Order of joins doesn’t change the total.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Why threads: parallel speedup', tag: 'Play',
        body: `<p>On a <b>multicore</b> CPU, threads of one process really do run at the same time. Split 24 units of work across threads and cores and watch the finish time.</p>
               <p>More threads than cores doesn't help. And any <b>serial</b> part that can't be split caps the speedup: that's <b>Amdahl's law</b>.</p>`,
        note: ['Amdahl’s law (1967)', 'With serial fraction s and n cores, speedup ≤ 1 / (s + (1 − s)/n). Even 10% serial work caps you at 10×, however many cores you buy.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const S = speedSim(st.cores, st.nthr, st.ser), U = 600 / 26, X = v => 70 + v * U, f = st.ss === null ? 1e9 : st.ss;
            let o = T(24, 22, `${st.nthr} thread${st.nthr > 1 ? 's' : ''} on ${st.cores} core${st.cores > 1 ? 's' : ''} · ${st.ser}% serial`, 'osa-b');
            for (let s = 0; s <= 24; s += 4) o += L(X(s), 34, X(s), 40 + 8 * 36, 'dash') + T(X(s), 54 + 8 * 36, s, 'osa-s', 'middle');
            for (let c = 0; c < 8; c++) {
              const y = 40 + c * 36, on = c < st.cores;
              o += T(24, y + 20, 'core ' + c, on ? 'osa-m' : 'osa-s', 'start', 'style="font-size:11px"') + R(X(0), y + 4, 24 * U, 26, on ? 'alt' : 'ghost', 5);
              if (on) S.lanes[c].forEach(sg => { if (sg.s >= f) return; const e = Math.min(sg.e, f); o += `<rect x="${X(sg.s)}" y="${y + 4}" width="${Math.max(1, (e - sg.s) * U - 0.5)}" height="26" rx="3" fill="${sg.th < 0 ? 'var(--ink)' : TC[sg.th % 8]}" opacity="${sg.th >= 8 ? 0.6 : 1}"/>`; });
            }
            const tot = S.total, sp = 24 / tot, am = 1 / (st.ser / 100 + (1 - st.ser / 100) / st.cores);
            o += L(X(tot), 34, X(tot), 40 + 8 * 36, 'on');
            o += T(Math.min(X(tot) + 6, 560), 36, `done at ${tot.toFixed(1)}`, 'osa-m');
            o += R(70, 360, 560, 36, 'acc', 8) + T(350, 383, `speedup ${sp.toFixed(2)}×   ·   Amdahl limit for ${st.cores} cores: ${am.toFixed(2)}×`, 'osa-b', 'middle');
            api.svg(SVG(700, 406, o));
          };
          const ov = api.overlay(`<span class="slider">cores <input type="range" min="1" max="8" value="${st.cores}" data-k="cores"><b>${st.cores}</b></span><span class="slider">threads <input type="range" min="1" max="16" value="${st.nthr}" data-k="nthr"><b>${st.nthr}</b></span><span class="slider">serial % <input type="range" min="0" max="50" step="5" value="${st.ser}" data-k="ser"><b>${st.ser}</b></span><button class="sbtn pri" data-b="go">▶ Animate</button>`, 'bottom');
          ov.querySelectorAll('input').forEach(inp => inp.oninput = () => { st[inp.dataset.k] = +inp.value; inp.nextElementSibling.textContent = inp.value; st.ss = null; tm.clear(); draw(); api.refresh(); });
          ov.querySelector('[data-b=go]').onclick = () => { tm.clear(); st.ss = 0; const tot = speedSim(st.cores, st.nthr, st.ser).total; tm.every(40, () => { st.ss += 0.4; draw(); if (st.ss >= tot) { st.ss = null; tm.clear(); draw(); api.toast(`Speedup <b>${(24 / tot).toFixed(2)}×</b>`); } }); };
          draw();
        },
        code: st => code('Amdahl’s law', ['s = serial fraction   = ' + (st.ser / 100).toFixed(2), 'n = cores             = ' + st.cores, '', 'speedup ≤ 1 / (s + (1 - s) / n)', `        = ${(1 / (st.ser / 100 + (1 - st.ser / 100) / st.cores)).toFixed(2)}`, '', '// threads beyond n just take turns', '// on the same cores (time-slicing)'], 'c', [3, 4]),
        panel: st => { const S = speedSim(st.cores, st.nthr, st.ser); return { title: 'Result', rows: [{ k: '1 thread, 1 core', v: '24.0' }, { k: 'This setup', v: S.total.toFixed(1), hl: true }, { k: 'Speedup', v: (24 / S.total).toFixed(2) + '×' }, { k: 'Busy threads', v: Math.min(st.nthr, st.cores) + ' at a time' }], foot: 'Black = serial part (runs on one core while others idle).' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Overlapping I/O', tag: 'Play',
        body: `<p>Threads help even on <b>one core</b>. A web server spends most of its time <b>waiting</b> for a database or disk. While one thread is blocked, the kernel runs another.</p>
               <p>Six requests, each 2 ms CPU, 8 ms waiting on I/O, 2 ms CPU. Change the thread count and compare.</p>`,
        note: ['Blocked threads are free', 'A blocked thread costs no CPU at all: it sits off the run queue until the I/O completes and an interrupt wakes it.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const draw = () => {
            const S = webSim(st.wt), U = Math.min(8, 600 / Math.max(40, S.total)), X = v => 80 + v * U, lim = st.wt0;
            let o = T(24, 22, `${st.wt} thread${st.wt > 1 ? 's' : ''}, 1 CPU core: all 6 requests done at ${S.total} ms`, 'osa-b');
            o += T(24, 54, 'CPU', 'osa-b') + R(X(0), 40, S.total * U, 24, 'alt', 4);
            for (let r = 0; r < 6; r++) o += T(24, 98 + r * 34, 'req ' + (r + 1), 'osa-m', 'start', 'style="font-size:11px"') + R(X(0), 84 + r * 34, S.total * U, 22, 'ghost', 4);
            S.segs.forEach(sg => { if (sg.t >= lim) return; const col = TC[sg.req % 8]; if (sg.kind === 'cpu') o += `<rect x="${X(sg.t)}" y="40" width="${U}" height="24" fill="${col}"/>`; o += `<rect x="${X(sg.t)}" y="${84 + sg.req * 34}" width="${U}" height="22" fill="${col}" opacity="${sg.kind === 'io' ? 0.35 : 1}"/>`; });
            for (let s = 0; s <= S.total; s += 10) o += T(X(s), 312, s, 'osa-s', 'middle');
            o += T(80, 340, 'solid = using the CPU · faded = blocked waiting for I/O', 'osa-s');
            o += R(80, 352, 300, 34, 'acc', 8) + T(230, 374, `CPU busy: ${S.util}%`, 'osa-b', 'middle');
            o += R(390, 352, 240, 34, 'hot', 8) + T(510, 374, `${(6000 / S.total).toFixed(0)} requests/second`, 'osa-dk', 'middle');
            api.svg(SVG(700, 400, o));
          };
          const ov = bar(api, [1, 2, 4, 6].map(n => btn('t' + n, n + ' thread' + (n > 1 ? 's' : ''), st.wt === n)).join(''), (b, el, o) => {
            st.wt = +b.slice(1); o.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('pri', x === el)); tm.clear(); st.wt0 = 0;
            const tot = webSim(st.wt).total; tm.every(25, () => { st.wt0 += 1; draw(); if (st.wt0 > tot) { tm.clear(); api.refresh(); } }); api.refresh();
          });
          st.wt0 = 1e9; ov; draw();
        },
        code: st => code('Thread per connection (sketch)', ['void *handle(void *arg) {', '    parse(req);             // 2 ms CPU', '    rows = db_query(req);   // 8 ms: thread BLOCKS', '    render(rows);           // 2 ms CPU', '    return NULL;', '}', '', `// ${st.wt} worker thread${st.wt > 1 ? 's' : ''} take requests in turn`], 'c', [2]),
        panel: st => { const S = webSim(st.wt), S1 = webSim(1); return { title: st.wt + ' thread' + (st.wt > 1 ? 's' : ''), rows: [{ k: 'All done at', v: S.total + ' ms', hl: true }, { k: '1 thread would take', v: S1.total + ' ms' }, { k: 'CPU utilisation', v: S.util + '%' }], foot: 'With 6 threads the CPU itself becomes the bottleneck: 6 × 4 ms of CPU work = 24 ms minimum.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'User vs kernel threads', tag: 'Concept',
        body: `<p>Who manages threads? <b>Kernel threads</b> are scheduled by the OS. <b>User-level threads</b> are juggled by a library inside the process, invisible to the kernel. The <b>mapping</b> between them matters.</p>
               <p>Pick a model, then make thread T1 do a blocking <code>read()</code>. Who keeps running?</p>`,
        note: ['On Linux', 'pthreads are 1:1 (NPTL, since 2003). Each <code>pthread_create</code> is a <code>clone()</code> with <code>CLONE_VM | CLONE_FILES | CLONE_THREAD | …</code>: a new task that shares the memory.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const map = m => m === '1:1' ? [0, 1, 2, 3] : m === 'N:1' ? [0, 0, 0, 0] : (st.blk ? [0, 1, 1, 1] : [0, 0, 1, 1]);
          const nK = m => m === '1:1' ? 4 : m === 'N:1' ? 1 : 2;
          const frozen = i => st.blk && (st.model === 'N:1' || i === 0);
          const draw = () => {
            const m = st.model, mp = map(m), K = nK(m);
            let o = T(24, 26, 'USER THREADS', 'osa-s') + T(24, 186, 'KERNEL THREADS', 'osa-s') + T(24, 316, 'CPUs', 'osa-s');
            const ux = i => 70 + i * 150, kx = j => K === 1 ? 295 : K === 2 ? 170 + j * 260 : 70 + j * 150;
            for (let i = 0; i < 4; i++) {
              const fz = frozen(i), x = ux(i);
              o += R(x, 36, 120, 76, fz ? 'bad' : '', 10) + `<rect x="${x + 10}" y="46" width="12" height="12" rx="3" fill="${TC[i]}"/>` + T(x + 28, 57, 'T' + (i + 1) + (i === 0 && st.blk ? ' read()' : ''), fz ? 'osa-wb' : 'osa-b', 'start', 'style="font-size:12.5px"');
              o += R(x + 10, 70, 100, 12, 'alt', 4) + `<rect x="${x + 10}" y="70" width="${st.up[i] % 100}" height="12" rx="4" fill="${TC[i]}"/>`;
              o += T(x + 10, 102, fz ? 'stuck' : 'running', fz ? 'osa-w' : 'osa-s', 'start', 'style="font-size:10px"');
              o += L(x + 60, 112, kx(mp[i]) + 60, 196, fz ? 'bad' : 'acc');
            }
            for (let j = 0; j < K; j++) { const blk = st.blk && (m === 'N:1' || mp[0] === j && (m !== 'M:N' || j === 0)); o += R(kx(j), 196, 120, 56, blk ? 'bad' : 'teal', 10) + T(kx(j) + 60, 222, 'kernel thread', 'osa-w', 'middle', 'style="font-size:11px"') + T(kx(j) + 60, 240, blk ? 'BLOCKED in read' : 'TID ' + (4600 + j), 'osa-w', 'middle', 'style="font-size:10.5px"'); if (!blk) o += L(kx(j) + 60, 252, j % 2 ? 470 : 230, 326, 'dash'); }
            [0, 1].forEach(c => o += R(c ? 410 : 170, 326, 120, 44, 'ink', 8) + T(c ? 470 : 230, 353, 'CPU ' + c, 'osa-wb', 'middle'));
            o += T(350, 398, MODELS[m], 'osa-t', 'middle');
            api.svg(SVG(700, 408, o));
          };
          tm.every(80, () => { for (let i = 0; i < 4; i++) if (!frozen(i)) st.up[i] = (st.up[i] + 1.5 + i * 0.3) % 100; draw(); });
          const ov = bar(api, Object.keys(MODELS).map(m => btn(m, m, st.model === m)).join('') + btn('blk', st.blk ? 'read() returns' : 'T1 calls read()'), (b, el, o) => {
            if (MODELS[b]) { st.model = b; st.blk = false; o.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('pri', x.dataset.b === b)); o.querySelector('[data-b=blk]').textContent = 'T1 calls read()'; }
            else { st.blk = !st.blk; el.textContent = st.blk ? 'read() returns' : 'T1 calls read()'; if (st.blk) api.toast(st.model === 'N:1' ? 'One block freezes <b>every</b> thread' : st.model === 'M:N' ? 'Runtime moves T2 to another kernel thread' : 'Only T1 waits; others keep running'); }
            draw(); api.refresh();
          });
          ov; draw();
        },
        code: st => code('See threads on Linux', ['$ ps -eLf | grep myserver   # one line per thread', 'ada  4600  4600 ...  myserver', 'ada  4600  4601 ...  myserver', '', '# pthread_create() under the hood (strace):', 'clone3({flags=CLONE_VM|CLONE_FS|CLONE_FILES|', '        CLONE_SIGHAND|CLONE_THREAD|', '        CLONE_SYSVSEM|CLONE_SETTLS|...}) = 4601'], 'sh', st.model === '1:1' ? [5, 6, 7] : [0]),
        panel: st => ({ title: 'Model ' + st.model, rows: [{ k: 'Kernel sees', v: { '1:1': '4 threads', 'N:1': '1 thread', 'M:N': '2 threads' }[st.model] }, { k: 'Uses 2 cores?', v: st.model === 'N:1' ? 'no' : 'yes' }, { k: 'Blocking call', v: st.model === 'N:1' ? 'freezes all' : 'only the caller', hl: st.blk }, { k: 'Switch cost', v: st.model === '1:1' ? 'kernel switch' : 'cheap, in user space' }] }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Thread pools', tag: 'Play',
        body: `<p>Creating a thread costs a system call, a stack and kernel bookkeeping. Instead of one thread per task, servers keep a <b>thread pool</b>: a fixed set of workers that pull tasks from a shared <b>queue</b>.</p>
               <p>Submit tasks and resize the pool. For CPU-bound work, about one worker per core is the sweet spot.</p>`,
        note: ['Everywhere', 'Java’s <code>ExecutorService</code>, Python’s <code>ThreadPoolExecutor</code>, Rust’s rayon, the Linux kernel’s own workqueues: all thread pools.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          const CORES = 4;
          const fit = () => { while (st.workers.length < st.pool) st.workers.push({ task: null, left: 0 }); if (st.workers.length > st.pool) st.workers = st.workers.filter((w, i) => i < st.pool || w.task); };
          const draw = () => {
            let o = T(24, 26, 'TASK QUEUE', 'osa-s');
            o += R(24, 34, 652, 50, 'alt', 10);
            st.q.slice(0, 20).forEach((t, i) => o += `<rect x="${34 + i * 32}" y="44" width="26" height="30" rx="5" fill="${TC[t.id % 8]}"/>` + T(47 + i * 32, 64, t.id, 'osa-w', 'middle', 'style="font-size:10px"'));
            if (st.q.length > 20) o += T(668, 64, '+' + (st.q.length - 20), 'osa-m', 'end');
            o += T(24, 116, `WORKERS (${st.workers.length}) · ${CORES} CPU cores`, 'osa-s');
            const running = st.workers.filter(w => w.task).length;
            st.workers.forEach((w, i) => {
              const x = 24 + (i % 4) * 165, y = 126 + Math.floor(i / 4) * 92;
              o += R(x, y, 155, 80, w.task ? 'on' : '', 10) + T(x + 12, y + 22, 'worker ' + (i + 1), 'osa-b', 'start', 'style="font-size:12.5px"');
              if (w.task) { o += `<rect x="${x + 12}" y="${y + 34}" width="30" height="30" rx="5" fill="${TC[w.task.id % 8]}"/>` + T(x + 27, y + 54, w.task.id, 'osa-w', 'middle', 'style="font-size:10px"'); o += R(x + 52, y + 44, 90, 10, 'alt', 4) + `<rect x="${x + 52}" y="${y + 44}" width="${90 * (1 - w.left / w.task.len)}" height="10" rx="4" fill="var(--accent)"/>`; }
              else o += T(x + 12, y + 54, 'idle, waiting on queue', 'osa-s', 'start', 'style="font-size:10.5px"');
            });
            o += T(24, 330, running > CORES ? `${running} busy workers share ${CORES} cores: each runs slower (time-slicing)` : `${running} busy worker${running === 1 ? '' : 's'}`, 'osa-t');
            o += R(24, 344, 652, 40, 'acc', 8) + T(350, 369, `completed ${st.doneT} / ${st.submitted}${st.submitted && st.doneT === st.submitted ? ` in ${st.finT} ticks` : ''}`, 'osa-b', 'middle');
            api.svg(SVG(700, 396, o));
          };
          tm.every(120, () => {
            fit(); let changed = false;
            st.workers.forEach(w => { if (!w.task && st.q.length) { w.task = st.q.shift(); w.left = w.task.len; changed = true; } });
            const busy = st.workers.filter(w => w.task), share = Math.min(1, CORES / Math.max(1, busy.length));
            busy.forEach(w => { w.left -= share; if (w.left <= 0.001) { w.task = null; st.doneT++; changed = true; } });
            if (busy.length || st.q.length) st.ptick++;
            if (st.submitted && st.doneT === st.submitted && !st.finT) { st.finT = st.ptick; api.toast(`20 tasks done in <b>${st.ptick}</b> ticks with ${st.pool} workers`); }
            draw(); if (changed) api.refresh();
          });
          const ov = api.overlay(`<button class="sbtn pri" data-b="sub">Submit 20 tasks</button><span class="slider">pool size <input type="range" min="1" max="8" value="${st.pool}"><b>${st.pool}</b></span>`, 'bottom');
          ov.querySelector('input').oninput = e => { st.pool = +e.target.value; e.target.nextElementSibling.textContent = st.pool; fit(); draw(); api.refresh(); };
          ov.querySelector('[data-b=sub]').onclick = () => { st.q = []; st.doneT = 0; st.submitted = 20; st.ptick = 0; st.finT = 0; st.workers.forEach(w => w.task = null); for (let i = 1; i <= 20; i++) st.q.push({ id: i, len: 4 }); draw(); api.refresh(); };
          fit(); draw();
        },
        code: st => code('A tiny pool (pthreads)', ['void *worker(void *_) {', '    for (;;) {', '        task_t t = queue_pop(&q);  // sleeps if empty', '        t.fn(t.arg);', '    }', '}', `for (int i = 0; i < ${st.pool}; i++)`, '    pthread_create(&th[i], NULL, worker, NULL);', 'queue_push(&q, task);             // submit'], 'c', [2, 3]),
        panel: st => ({ title: `Pool of ${st.pool}`, rows: [{ k: 'Queued', v: st.q.length }, { k: 'Running', v: st.workers.filter(w => w.task).length, hl: true }, { k: 'Done', v: `${st.doneT} / ${st.submitted}` }, { k: 'Ideal (4 cores)', sub: '20 tasks × 4 ticks / 4', v: '20 ticks' }], foot: 'Past 4 workers nothing gets faster: extra threads only time-share the same 4 cores.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'Event loops & green threads', tag: 'Deep dive',
        body: `<p>Ten thousand connections would need ten thousand threads and stacks. An <b>event loop</b> uses <b>one</b> thread instead: it asks the kernel which sockets are ready (<code>epoll_wait</code>), runs a short callback for each, and loops. nginx, Node.js and Python's asyncio all work this way.</p>
               <p>The catch: one slow callback stalls <b>everyone</b>. Try it.</p>`,
        note: ['Green threads', 'Go’s goroutines and Java’s virtual threads (JDK 21, 2023) hide this loop: you write blocking-looking code, and the runtime parks the cheap user thread and runs another on the same kernel thread.'],
        scene(api) {
          const st = api.st, tm = timers(api);
          if (!st.ev) st.ev = { conns: Array.from({ length: 6 }, () => ({ wait: 0, lat: [] })), ang: 0, busy: 0, cur: -1 };
          const draw = () => {
            const E = st.ev; let o = '';
            const cx = 200, cy = 200, r = 120;
            o += `<circle cx="${cx}" cy="${cy}" r="${r}" class="osa-l" style="stroke-width:8;stroke:var(--line)"/>`;
            const a = E.ang, px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
            [['epoll_wait()', -Math.PI / 2], ['run callbacks', Math.PI / 6], ['back to wait', 5 * Math.PI / 6]].forEach(([n, ang]) => o += T(cx + (r + 26) * Math.cos(ang), cy + (r + 26) * Math.sin(ang) + 4, n, 'osa-m', 'middle', 'style="font-size:11px"'));
            o += `<circle cx="${px}" cy="${py}" r="12" class="osa-dot" ${E.busy > 0 ? 'style="fill:var(--bad)"' : ''}/>`;
            o += R(cx - 70, cy - 30, 140, 60, E.busy > 0 ? 'bad' : 'teal', 12) + T(cx, cy - 4, 'ONE thread', 'osa-wb', 'middle') + T(cx, cy + 15, E.busy > 0 ? 'stuck in sleep(2)' : E.cur >= 0 ? `serving conn ${E.cur + 1}` : 'waiting', 'osa-w', 'middle', 'style="font-size:11px"');
            E.conns.forEach((c, i) => {
              const y = 30 + i * 56, x = 400, wait = c.wait;
              o += R(x, y, 280, 46, wait > 6 ? 'bad' : wait > 0 ? 'on' : '', 9) + T(x + 12, y + 20, 'socket ' + (i + 1), wait > 6 ? 'osa-wb' : 'osa-b', 'start', 'style="font-size:12.5px"');
              o += T(x + 12, y + 37, wait > 0 ? `data waiting ${wait * 50} ms` : 'idle', wait > 6 ? 'osa-w' : 'osa-s', 'start', 'style="font-size:10.5px"');
              const avg = c.lat.length ? c.lat.reduce((p, q) => p + q, 0) / c.lat.length : 0;
              o += T(x + 268, y + 28, c.lat.length ? `avg ${Math.round(avg * 50)} ms` : '', wait > 6 ? 'osa-w' : 'osa-m', 'end', 'style="font-size:11px"');
              if (wait > 0) o += L(x, y + 23, cx + 70, cy, wait > 6 ? 'bad' : 'dash');
            });
            api.svg(SVG(700, 380, o));
          };
          tm.every(50, () => {
            const E = st.ev;
            E.conns.forEach(c => { if (c.wait > 0) c.wait++; else if (Math.random() < 0.025) c.wait = 1; });
            if (E.busy > 0) { E.busy--; }
            else {
              E.ang += 0.35;
              if (Math.random() < 0.3) { const ready = E.conns.map((c, i) => i).filter(i => E.conns[i].wait > 0); if (ready.length) { const i = ready[0]; E.cur = i; E.conns[i].lat.push(E.conns[i].wait); if (E.conns[i].lat.length > 8) E.conns[i].lat.shift(); E.conns[i].wait = 0; if (st.evBlock && i === 2) { E.busy = 40; api.toast('Callback for socket 3 <b>blocks</b>: the whole loop stops'); } } else E.cur = -1; }
            }
            draw();
          });
          bar(api, btn('blk', st.evBlock ? 'Socket 3 handler: sleep(2) ON' : 'Make socket 3’s handler block', st.evBlock) + btn('rs', 'Reset'), (b, el) => {
            if (b === 'blk') { st.evBlock = !st.evBlock; el.textContent = st.evBlock ? 'Socket 3 handler: sleep(2) ON' : 'Make socket 3’s handler block'; el.classList.toggle('pri', st.evBlock); }
            else st.ev = null, st.ev = { conns: Array.from({ length: 6 }, () => ({ wait: 0, lat: [] })), ang: 0, busy: 0, cur: -1 };
            api.refresh();
          });
          draw();
        },
        code: st => code('An epoll event loop (C)', ['int ep = epoll_create1(0);', '/* epoll_ctl(ep, EPOLL_CTL_ADD, sock, ...) each */', 'struct epoll_event ev[64];', 'for (;;) {', '    int n = epoll_wait(ep, ev, 64, -1);  // sleep', '    for (int i = 0; i < n; i++)', '        handle(ev[i].data.fd);   // must be quick!', '}', st.evBlock ? '// handle() for socket 3 calls sleep(2): BAD' : '// never block inside handle()'], 'c', st.evBlock ? [6, 8] : [4]),
        panel: st => ({ title: 'Event loop', rows: [{ k: 'Threads', v: 1 }, { k: 'Connections', v: 6 }, { k: 'Blocking handler', v: st.evBlock ? 'yes: everyone waits' : 'no', hl: st.evBlock }], foot: 'Rule of event loops: never block. Push slow work to a thread pool and get a callback when it is done.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Threads share one address space but each has its own stack and registers. They buy parallelism on multicore and overlap I/O, and pools and event loops tame their cost. Next: how the kernel decides <b>which</b> thread runs. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Which of these is NOT shared between threads of one process?', o: ['Global variables', 'The heap', 'Open file descriptors', 'The stack'], a: 3, why: 'Each thread has its own stack (and registers); everything else is shared.' },
          { q: 'A program is 20% serial. With 8 cores, the best possible speedup is about…', o: ['8×', '5×', '3.3×', '1.25×'], a: 2, why: '1 / (0.2 + 0.8/8) = 1 / 0.3 ≈ 3.3×.' },
          { q: 'In an N:1 green-thread library, one thread calls a blocking read(). What happens?', o: ['Only that thread waits', 'All threads in the process stop', 'The read fails', 'The kernel creates a new thread'], a: 1, why: 'The single kernel thread blocks, so the library can’t run any other user thread.' },
        ],
        scene(api) {
          const draw = k => {
            Iso.reset(32); let s = Iso.box(-0.5, -0.5, -0.4, 9, 5, 0.4, { cls: 'board' });
            s += `<g style="--tint:#16867d">` + Iso.box(0, 2.4, 0, 8, 2, 0.5, { cls: 'tint', extra: Iso.textL(4, 4.4, 0.25, 'shared: code · heap · files', '', 11) }) + '</g>';
            for (let i = 0; i < 4; i++) s += `<g style="--tint:${TC[i]}">` + Iso.box(i * 2.05, 0, 0, 1.6, 1.6, k === i ? 1.8 : 1.1, { cls: 'click tint', id: i, extra: Iso.textL(i * 2.05 + 0.8, 1.6, (k === i ? 1.8 : 1.1) / 2, 'T' + (i + 1), '', 12) }) + '</g>';
            s += Iso.pill(4, 1, 2.2, k >= 0 ? `T${k + 1}: own stack + registers` : 'click a thread', 'acc', 50);
            api.svg(Iso.svg(s));
          };
          onClick(api, id => draw(+id));
          draw(-1);
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Thread', sub: 'own stack + registers', v: 'shares memory' }, { k: 'pthreads', sub: 'create / join', v: '1:1 on Linux' }, { k: 'Speedup', sub: 'Amdahl’s law', v: '1/(s+(1−s)/n)' }, { k: 'I/O overlap', sub: 'blocked threads are free', v: 'even 1 core' }, { k: 'Pools & loops', sub: 'reuse, epoll', v: 'scale' }],
          foot: 'Next up: <b>CPU scheduling</b>.' }),
      },
    ],
  });
})();
