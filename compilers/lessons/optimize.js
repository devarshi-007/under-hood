// Lesson · Classic Optimizations (Compiler Craft)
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

  // ---------- a real (tiny) optimiser over straight-line three-address code ----------
  const isN = v => typeof v === 'number';
  const P0 = () => [
    { d: 'a', a: 4, op: '*', b: 2 }, { d: 'b', a: 'a', op: '+', b: 0 }, { d: 'c', a: 'x', op: '*', b: 'b' }, { d: 'd', a: 'x', op: '*', b: 'a' },
    { d: 'k', a: 'a', op: '-', b: 8 }, { d: 'e', a: 'c', op: '+', b: 'd' }, { d: 'y', a: 'e' }, { d: 't1', a: 'y', op: '*', b: 4 }, { ret: 1, a: 't1' },
  ].map((o, i) => ({ ...o, id: i, dead: false, ch: null }));
  const MINI = ['fn f(x: int): int {', '  let a = 4 * 2;', '  let b = a + 0;', '  let c = x * b;', '  let d = x * a;', '  let k = a - 8;   // never used', '  let e = c + d;', '  let y = e;', '  return y * 4;', '}'];
  const fmt = I => I.ret ? `return ${I.a}` : I.op ? `${I.d} = ${I.a} ${I.op} ${I.b}` : `${I.d} = ${I.a}`;
  const live = p => p.filter(I => !I.dead);
  const EV = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '<<': (a, b) => a << b };
  const subst = (p, from, to, tag) => { let c = false; live(p).forEach(I => ['a', 'b'].forEach(f => { if (I[f] === from) { I[f] = to; I.ch = tag; c = true; } })); return c; };
  const toCopy = (I, v, tag) => { I.a = v; I.op = null; delete I.b; I.ch = tag; };
  const PASS = {
    fold: { n: 'Constant folding', s: 'Fold', f(p) { let c = false; live(p).forEach(I => {
      if (I.ret || !I.op) return;
      if (isN(I.a) && isN(I.b)) toCopy(I, EV[I.op](I.a, I.b), 'fold');
      else if ((I.op === '+' || I.op === '-' || I.op === '<<') && I.b === 0 || I.op === '*' && I.b === 1) toCopy(I, I.a, 'fold');
      else if (I.op === '+' && I.a === 0 || I.op === '*' && I.a === 1) toCopy(I, I.b, 'fold');
      else if (I.op === '*' && (I.a === 0 || I.b === 0)) toCopy(I, 0, 'fold');
      else return; c = true; }); return c; } },
    cprop: { n: 'Constant propagation', s: 'ConstProp', f(p) { let c = false; live(p).forEach(I => { if (!I.ret && !I.op && isN(I.a)) c = subst(p, I.d, I.a, 'cprop') || c; }); return c; } },
    copy: { n: 'Copy propagation', s: 'CopyProp', f(p) { let c = false; live(p).forEach(I => { if (!I.ret && !I.op && !isN(I.a)) c = subst(p, I.d, I.a, 'copy') || c; }); return c; } },
    cse: { n: 'Common subexpression elim.', s: 'CSE', f(p) { const seen = {}; let c = false; live(p).forEach(I => {
      if (I.ret || !I.op) return; let [a, b] = [I.a, I.b];
      if ((I.op === '+' || I.op === '*') && String(a) > String(b)) [a, b] = [b, a];
      const k = I.op + '|' + a + '|' + b; if (seen[k]) { toCopy(I, seen[k], 'cse'); c = true; } else seen[k] = I.d; }); return c; } },
    dce: { n: 'Dead code elimination', s: 'DCE', f(p) { let c = false, again = true; while (again) { again = false; const used = new Set();
      live(p).forEach(I => [I.a, I.b].forEach(v => { if (typeof v === 'string') used.add(v); }));
      live(p).forEach(I => { if (!I.ret && !used.has(I.d)) { I.dead = true; I.ch = 'dce'; again = c = true; } }); } return c; } },
    sr: { n: 'Strength reduction', s: 'Strength', f(p) { let c = false; live(p).forEach(I => {
      if (I.op !== '*') return; if (isN(I.a) && !isN(I.b)) [I.a, I.b] = [I.b, I.a];
      if (isN(I.b) && I.b > 1 && (I.b & (I.b - 1)) === 0) { I.op = '<<'; I.b = Math.log2(I.b); I.ch = 'sr'; c = true; } }); return c; } },
  };
  const ORDER = ['fold', 'cprop', 'copy', 'cse', 'dce', 'sr'];
  const runFix = on => { const p = P0(); for (let r = 0; r < 12; r++) { let c = false; ORDER.forEach(k => { if (on[k]) c = PASS[k].f(p) || c; }); if (!c) break; } return p; };
  const TAGC = { fold: '#f4a51c', cprop: '#4d8dff', copy: '#22b8cf', cse: '#a07cff', dce: '#d9534f', sr: '#3ccf6e' };

  // before → after listing
  function listing(p, o = {}) {
    const orig = P0(), y0 = 62, rh = 36, n = live(p).length;
    let s = `<text class="h" x="40" y="34">THREE-ADDRESS CODE (BEFORE)</text><text class="h" x="370" y="34">AFTER YOUR PASSES</text>`;
    orig.forEach((I, k) => {
      const y = y0 + k * rh, P = p[k], same = fmt(P) === fmt(I) && !P.dead;
      s += `<rect class="bx alt" x="30" y="${y}" width="270" height="${rh - 6}" rx="7"/><text class="m" x="44" y="${y + 20}">${esc(fmt(I))}</text>`;
      s += `<path class="ed ${same ? '' : 'hi'}" d="M306 ${y + 15}H352" marker-end="url(#${same ? 'bkA' : 'bkAh'})"/>`;
      const cls = P.dead ? 'bad' : same ? '' : 'hi', key = fmt(P) + P.dead;
      s += `<g class="${P.dead ? 'dead' : ''}"><rect class="bx ${cls} ${o.prev && o.prev[k] !== key ? 'pop' : ''}" x="360" y="${y}" width="290" height="${rh - 6}" rx="7"/><text class="m" x="374" y="${y + 20}">${esc(fmt(P))}</text>`;
      if (P.dead) s += `<line class="strike" x1="370" y1="${y + 15}" x2="${380 + fmt(P).length * 8}" y2="${y + 15}"/>`;
      s += '</g>';
      if (!same && P.ch) s += `<rect x="560" y="${y + 6}" width="82" height="18" rx="9" fill="${TAGC[P.ch]}"/><text class="s mid dk" x="601" y="${y + 19}" style="fill:#17181c">${PASS[P.ch].s}</text>`;
    });
    const by = y0 + orig.length * rh + 14;
    s += `<text class="b" x="30" y="${by + 16}">${orig.length} instructions → <tspan style="fill:var(--accent)">${n}</tspan></text>`;
    s += `<rect class="bx alt" x="300" y="${by + 2}" width="350" height="20" rx="6"/><rect class="bx acc" x="300" y="${by + 2}" width="${350 * n / orig.length}" height="20" rx="6"/>`;
    return SVG(680, by + 40, s);
  }
  const keyOf = p => p.map(P => fmt(P) + P.dead);

  // pass toggles shared by steps 1 and 2
  function passToy(api, avail) {
    const st = api.st; let prev = null;
    const draw = () => { const p = runFix(st.on); api.svg(listing(p, { prev })); prev = keyOf(p); st.cnt = live(p).length; api.refresh(); };
    const btns = () => avail.map(k => `<button class="sbtn ${st.on[k] ? 'pri' : ''}" data-a="${k}">${st.on[k] ? '✓ ' : ''}${PASS[k].s}</button>`).join('') + `<button class="sbtn" data-a="none">Reset</button>`;
    const o = ov(api, btns(), a => {
      if (a === 'all') avail.forEach(k => st.on[k] = true); else if (a === 'none') ORDER.forEach(k => st.on[k] = false); else st.on[a] = !st.on[a];
      o.innerHTML = btns(); const before = st.cnt; draw();
      if (st.cnt < before) api.toast(`Down to <b>${st.cnt}</b> instructions, same answer`);
    }, 'top');
    draw();
  }

  // gcc -O2 output for x * k, k = 0..32 (from gcc 16, -O2 -masm=intel)
  const MUL = { 0: 'xor eax, eax', 1: 'mov eax, edi', 2: 'lea eax, [rdi+rdi]', 3: 'lea eax, [rdi+rdi*2]', 4: 'lea eax, [0+rdi*4]', 5: 'lea eax, [rdi+rdi*4]', 6: 'lea eax, [rdi+rdi*2]|add eax, eax',
    7: 'lea eax, [0+rdi*8]|sub eax, edi', 8: 'lea eax, [0+rdi*8]', 9: 'lea eax, [rdi+rdi*8]', 10: 'lea eax, [rdi+rdi*4]|add eax, eax', 11: 'lea eax, [rdi+rdi*4]|lea eax, [rdi+rax*2]',
    12: 'lea eax, [rdi+rdi*2]|sal eax, 2', 13: 'lea eax, [rdi+rdi*2]|lea eax, [rdi+rax*4]', 15: 'mov eax, edi|sal eax, 4|sub eax, edi', 16: 'mov eax, edi|sal eax, 4', 17: 'mov eax, edi|sal eax, 4|add eax, edi',
    18: 'lea eax, [rdi+rdi*8]|add eax, eax', 19: 'lea eax, [rdi+rdi*8]|lea eax, [rdi+rax*2]', 20: 'lea eax, [rdi+rdi*4]|sal eax, 2', 21: 'lea eax, [rdi+rdi*4]|lea eax, [rdi+rax*4]',
    24: 'lea eax, [rdi+rdi*2]|sal eax, 3', 25: 'lea eax, [rdi+rdi*4]|lea eax, [rax+rax*4]', 27: 'lea eax, [rdi+rdi*2]|lea eax, [rax+rax*8]', 31: 'mov eax, edi|sal eax, 5|sub eax, edi', 32: 'mov eax, edi|sal eax, 5' };
  const mulSeq = k => (MUL[k] || `imul eax, edi, ${k}`).split('|');
  // run the sequence symbolically: each register holds "c·x"; returns the coefficient after every instruction
  function mulTrace(seq) {
    const R = { x: 1, a: 0 }, rk = r => /di/.test(r) ? 'x' : 'a', out = [];
    seq.forEach(l => {
      const [op, rest] = [l.split(' ')[0], l.slice(l.indexOf(' ') + 1)], args = rest.split(/,\s*/);
      if (op === 'xor') R.a = 0; else if (op === 'mov') R.a = R[rk(args[1])];
      else if (op === 'lea') R.a = args[1].replace(/[[\]]/g, '').split('+').reduce((t, term) => { const [r, m] = term.split('*'); return t + (/^\d+$/.test(r) ? 0 : R[rk(r)] * (m ? +m : 1)); }, 0);
      else if (op === 'add') R.a += R[rk(args[1])]; else if (op === 'sub') R.a -= R[rk(args[1])]; else if (op === 'sal') R.a *= 2 ** +args[1]; else if (op === 'imul') R.a = +args[2];
      out.push(R.a);
    });
    return out;
  }
  const lat = l => /^imul/.test(l) ? 3 : /^(mov|xor)/.test(l) ? 0 : 1;

  // LICM: interpret the loop and count executed instructions
  const LOOP = [['s = 0', 0], ['i = 0', 1], ['L1: t0 = i >= n', 2], ['    if t0 goto L2', 2], ['    t1 = a * b', 3], ['    t2 = t1 * i', 4], ['    s = s + t2', 4], ['    i = i + 1', 5], ['    goto L1', 2], ['L2: return s', 7]];
  const loopProg = licm => licm ? [LOOP[0], LOOP[1], ['t1 = a * b', 3, 1], ...LOOP.slice(2, 4), ...LOOP.slice(5)] : LOOP;
  function runLoop(prog, n) {
    const E = { a: 3, b: 4, n, s: 0, i: 0 }, trace = []; let pc = 0, guard = 0;
    const lab = l => prog.findIndex(x => x[0].trim().startsWith(l + ':'));
    while (pc < prog.length && guard++ < 999) {
      trace.push(pc); const t = prog[pc][0].replace(/^\s*L\d:\s*/, '').trim();
      let m;
      if ((m = /^if (\w+) goto (\w+)/.exec(t))) { pc = E[m[1]] ? lab(m[2]) : pc + 1; continue; }
      if ((m = /^goto (\w+)/.exec(t))) { pc = lab(m[1]); continue; }
      if (/^return/.test(t)) break;
      m = /^(\w+) = (\w+)(?: (\S+) (\w+))?$/.exec(t); const v = x => isNaN(x) ? E[x] : +x;
      E[m[1]] = m[3] ? ({ '+': (p, q) => p + q, '*': (p, q) => p * q, '>=': (p, q) => +(p >= q) })[m[3]](v(m[2]), v(m[4])) : v(m[2]); pc++;
    }
    return { trace, s: E.s };
  }

  // pipeline (ordering) runner: each pass exactly once, in the given order
  const runSeq = seq => { const p = P0(), counts = []; seq.forEach(k => { PASS[k].f(p); counts.push(live(p).length); }); return { p, counts }; };
  const GOOD = ['fold', 'cprop', 'fold', 'copy', 'cse', 'copy', 'dce', 'sr'], BAD = ['dce', 'sr', 'cse', 'copy', 'cprop', 'fold'];

  const INT_MAX = 2147483647, INT_MIN = -2147483648;

  Course.register({
    id: 'optimize',
    state: () => ({ on: {}, cnt: 9, k: 6, n: 4, licm: false, pc: -1, run: null, inl: 0, seq: GOOD.slice(), shown: -1, ub: 'ovf', ux: 1000, np: 'ok' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Folding & propagation', tag: 'Concept',
        body: `<p>The <b>optimiser</b> rewrites the IR into something cheaper that always gives the <b>same answer</b>. Most passes are small, local rewrites.</p>
               <p><b>Constant folding</b> does arithmetic at compile time (<code>4 * 2</code> becomes <code>8</code>). <b>Constant</b> and <b>copy propagation</b> swap names for what they hold. Toggle the passes and watch them feed each other.</p>`,
        note: ['Why so silly?', 'Nobody writes <code>a + 0</code>, but earlier passes such as inlining and macro expansion produce code like this all the time.'],
        scene(api) { passToy(api, ['fold', 'cprop', 'copy']); },
        code: st => ({ title: 'The Mini source', lines: MINI.map(src), hl: st.on.fold || st.on.cprop ? [1, 2] : [] }),
        panel: st => ({ title: 'Passes', rows: ['fold', 'cprop', 'copy'].map(k => ({ k: PASS[k].n, v: st.on[k] ? 'on' : 'off', hl: st.on[k] })).concat([{ k: 'Instructions left', v: st.cnt }]), foot: 'The passes rewrite lines but delete nothing. Deleting is the job of the next step.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'CSE & dead code', tag: 'Play',
        body: `<p><b>Common subexpression elimination</b> (CSE) notices that <code>x * 8</code> is computed twice and reuses the first result. <b>Dead code elimination</b> (DCE) deletes any instruction whose result nobody reads.</p>
               <p>Turn on everything and the 9-line block shrinks to 4.</p>`,
        note: ['Teamwork', 'CSE only fires once propagation has made both lines say <code>x * 8</code>. DCE only finds work once propagation has removed the last use. Passes enable each other.'],
        scene(api) { passToy(api, ['fold', 'cprop', 'copy', 'cse', 'dce']); },
        code: st => ({ title: 'CSE and DCE, as pseudocode', lines: ['seen = {}', 'for ins in block:                 // CSE', '  if ins is "d = a op b":', '    key = (op, a, b)', '    if key in seen: ins = "d = " + seen[key]', '    else: seen[key] = d', '', 'used = names read by any live ins  // DCE', 'delete every "d = ..." with d not in used', 'repeat until nothing changes'].map(src), hl: [...(st.on.cse ? [1, 2, 3, 4, 5] : []), ...(st.on.dce ? [7, 8, 9] : [])] }),
        panel: st => ({ title: 'Instructions: ' + st.cnt, rows: ['fold', 'cprop', 'copy', 'cse', 'dce'].map(k => ({ k: PASS[k].n, v: st.on[k] ? 'on' : 'off', hl: st.on[k] })), foot: '<code>return</code> is never dead: its value leaves the function.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Strength reduction', tag: 'Play',
        body: `<p><b>Strength reduction</b> swaps an expensive operation for cheaper ones. A multiply takes about 3 cycles. A shift, an add or an <code>lea</code> takes 1.</p>
               <p>Pick a constant and see what <b>real gcc -O2</b> emits for <code>x * k</code>. Each step multiplies <code>x</code> a little further.</p>`,
        note: ['lea, the secret multiplier', '<code>lea eax, [rdi+rdi*4]</code> is meant for addresses, but it computes <code>x + 4x = 5x</code> in one cycle, with no memory access.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const seq = mulSeq(st.k), tr = mulTrace(seq), L = seq.reduce((a, l) => a + lat(l), 0);
            let s = `<text class="m" x="40" y="40">gcc -O2 · int f(int x) { return x * ${st.k}; }</text>`;
            const chips = ['x'].concat(tr.map(c => c === 0 ? '0' : c === 1 ? 'x' : c + 'x'));
            const cw = 116, x0 = 340 - chips.length * cw / 2;
            chips.forEach((c, i) => {
              const x = x0 + i * cw, last = i === chips.length - 1;
              if (i) s += `<path class="ed ${last ? 'hi' : ''}" d="M${x - 34} 120H${x - 6}" marker-end="url(#${last ? 'bkAh' : 'bkA'})"/>`;
              s += `<g class="pop" style="animation-delay:${i * 0.12}s"><rect class="bx ${last ? 'on' : i ? 'ac' : 'alt'}" x="${x - 30}" y="96" width="${cw - 50 + 20}" height="48" rx="10"/><text class="mb mid" x="${x + 13}" y="126">${c}</text></g>`;
              if (i) s += `<text class="s mid" x="${x + 13}" y="166">${esc(seq[i - 1].split(' ')[0])}</text>`;
            });
            seq.forEach((l, i) => { s += `<rect class="bx ${/imul/.test(l) ? 'bad' : 'ac'}" x="150" y="${200 + i * 40}" width="380" height="32" rx="7"/><text class="m" x="166" y="${221 + i * 40}">${esc(l)}</text><text class="s end" x="518" y="${221 + i * 40}">${lat(l) ? lat(l) + ' cycle' + (lat(l) > 1 ? 's' : '') : '~free'}</text>`; });
            const by = 200 + 3 * 40 + 20;
            s += `<text class="t" x="150" y="${by + 16}">latency</text>`;
            s += `<rect class="bx alt" x="230" y="${by + 2}" width="300" height="18" rx="5"/><rect class="bx ${L < 3 ? 'acc' : 'on'}" x="230" y="${by + 2}" width="${Math.max(6, 100 * L)}" height="18" rx="5"/><text class="s" x="${236 + Math.max(6, 100 * L)}" y="${by + 15}">${L} cycle${L === 1 ? '' : 's'}</text>`;
            s += `<rect class="bx alt" x="230" y="${by + 28}" width="300" height="18" rx="5"/><rect class="bx red" x="230" y="${by + 28}" width="300" height="18" rx="5" opacity=".75"/><text class="s w" x="238" y="${by + 41}" style="fill:#fff">imul: 3 cycles</text>`;
            api.svg(SVG(680, by + 64, s)); api.refresh();
          };
          const o = ov(api, `<span class="slider">k = <input type="range" min="0" max="32" value="${st.k}" data-k><b>${st.k}</b></span><button class="sbtn" data-a="9">×9</button><button class="sbtn" data-a="11">×11</button><button class="sbtn" data-a="14">×14</button><button class="sbtn" data-a="16">×16</button>`, a => { st.k = +a; inp.value = a; inp.nextElementSibling.textContent = a; draw(); if (a === '14') api.toast('No cheap recipe for 14: gcc just uses <b>imul</b>'); });
          const inp = o.querySelector('[data-k]');
          inp.oninput = () => { st.k = +inp.value; inp.nextElementSibling.textContent = st.k; draw(); };
          draw();
        },
        code: st => ({ title: `x * ${st.k}: gcc -O2 vs naive`, lines: ['; gcc -O2', ...mulSeq(st.k).map(l => '  ' + l), '  ret', '', '; naive: one multiply', `  imul eax, edi, ${st.k}`, '  ret'].map(asm), hl: mulSeq(st.k).map((_, i) => i + 1) }),
        panel: st => { const seq = mulSeq(st.k), L = seq.reduce((a, l) => a + lat(l), 0); return { title: `x × ${st.k}`, rows: [{ k: 'Instructions', v: seq.length }, { k: 'Latency (approx.)', v: L + ' cyc', hl: true }, { k: 'Naive imul', v: '3 cyc' }, { k: 'Check', sub: 'symbolic run', v: mulTrace(seq).pop() + '·x' }], foot: 'Rough latencies for recent x86 cores. A register-to-register <code>mov</code> is usually free, removed during register renaming.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Loop-invariant code motion', tag: 'Play',
        body: `<p>Inside this loop, <code>a * b</code> gives the same answer on every trip: it is <b>loop-invariant</b>. <b>Code motion</b> hoists it into the <b>preheader</b>, so it runs once instead of <i>n</i> times.</p>
               <p>Run the loop, then switch LICM on and run it again. Watch the per-line counters.</p>`,
        note: ['Loops are where time goes', 'A saving of one instruction inside a loop that runs a million times beats ten savings in straight-line code. That is why optimisers focus on loops.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const prog = loopProg(st.licm), R = st.run, cnt = prog.map(() => 0);
            if (R) R.trace.slice(0, R.at).forEach(pc => cnt[pc]++);
            const y0 = 50, rh = 32, mx = Math.max(1, st.n + 1);
            let s = `<text class="h" x="40" y="32">${st.licm ? 'AFTER LICM' : 'ORIGINAL LOOP'} · a = 3, b = 4, n = ${st.n}</text>`;
            prog.forEach((L, k) => {
              const y = y0 + k * rh, cur = R && R.trace[R.at - 1] === k, hoist = L[2];
              s += `<g ${hoist && st.hoistAnim ? 'class="slide" style="--dy:64px"' : ''}><rect class="bx ${cur ? 'hi' : hoist ? 'ac' : k >= (st.licm ? 3 : 2) && k <= (st.licm ? 8 : 8) ? 'alt' : ''}" x="40" y="${y}" width="290" height="${rh - 5}" rx="6"/><text class="m" x="54" y="${y + 18}">${esc(L[0])}</text></g>`;
              if (cur) s += `<path class="ed hi" d="M14 ${y + 13}H34" marker-end="url(#bkAh)"/>`;
              s += `<rect class="bx alt" x="350" y="${y + 6}" width="200" height="15" rx="4"/><rect class="bx ${hoist ? 'acc' : 'on'}" x="350" y="${y + 6}" width="${200 * Math.min(1, cnt[k] / mx)}" height="15" rx="4"/><text class="s" x="560" y="${y + 18}">×${cnt[k]}</text>`;
            });
            const lo = y0 + prog.findIndex(L => /L1:/.test(L[0])) * rh, hi = y0 + prog.findIndex(L => /goto L1/.test(L[0])) * rh + rh - 5;
            s += `<path class="ed dash" d="M336 ${lo + 4}h8V${hi - 4}h-8"/><text class="s" x="604" y="${(lo + hi) / 2}" class="s">loop</text>`;
            const a = runLoop(loopProg(false), st.n).trace.length, b = runLoop(loopProg(true), st.n).trace.length, by = y0 + prog.length * rh + 18;
            s += `<text class="t" x="40" y="${by + 13}">without LICM</text><rect class="bx red" x="160" y="${by}" width="${400 * a / 100}" height="16" rx="4" opacity=".8"/><text class="s" x="${168 + 400 * a / 100}" y="${by + 12}">${a} instructions</text>`;
            s += `<text class="t" x="40" y="${by + 39}">with LICM</text><rect class="bx acc" x="160" y="${by + 26}" width="${400 * b / 100}" height="16" rx="4"/><text class="s" x="${168 + 400 * b / 100}" y="${by + 38}">${b} instructions</text>`;
            api.svg(SVG(680, by + 56, s)); st.hoistAnim = false; api.refresh();
          };
          const run = () => { T.clear(); st.run = { ...runLoop(loopProg(st.licm), st.n), at: 0 }; T.every(st.n > 8 ? 45 : 90, () => { if (st.run.at >= st.run.trace.length) { T.clear(); api.toast(`Done: <b>${st.run.trace.length}</b> instructions, s = ${st.run.s}`); return; } st.run.at++; draw(); }); };
          const o = ov(api, `<button class="sbtn pri" data-a="run">▶ Run loop</button><button class="sbtn ${st.licm ? 'pri' : ''}" data-a="licm">LICM: ${st.licm ? 'ON' : 'OFF'}</button><span class="slider">n = <input type="range" min="1" max="12" value="${st.n}" data-n><b>${st.n}</b></span>`, (a, b) => {
            if (a === 'run') run();
            if (a === 'licm') { T.clear(); st.licm = !st.licm; st.hoistAnim = st.licm; st.run = null; b.textContent = 'LICM: ' + (st.licm ? 'ON' : 'OFF'); b.classList.toggle('pri', st.licm); draw(); if (st.licm) api.toast('<b>t1 = a * b</b> hoisted into the preheader'); }
          });
          const inp = o.querySelector('[data-n]');
          inp.oninput = () => { T.clear(); st.n = +inp.value; inp.nextElementSibling.textContent = st.n; st.run = null; draw(); };
          draw();
        },
        code: st => { const L = st.licm ? ['let s = 0;', 'let i = 0;', 'let t = a * b;     // hoisted: runs once', 'while (i < n) {', '  s = s + t * i;', '  i = i + 1;', '}', 'return s;'] : ['let s = 0;', 'let i = 0;', 'while (i < n) {', '  let t = a * b;   // same every time!', '  s = s + t * i;', '  i = i + 1;', '}', 'return s;'];
          const R = st.run, pc = R && R.at ? R.trace[R.at - 1] : -1, mini = pc >= 0 ? loopProg(st.licm)[pc][1] : -1;
          const map = st.licm ? { 0: 0, 1: 1, 3: 2, 2: 3, 4: 4, 5: 5, 7: 7 } : { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 7: 7 };
          return { title: 'The Mini loop' + (st.licm ? ' (as optimised)' : ''), lines: L.map(src), hl: mini >= 0 ? [map[mini]] : [] }; },
        panel: st => { const a = runLoop(loopProg(false), st.n).trace.length, b = runLoop(loopProg(true), st.n).trace.length; return { title: 'Loop of ' + st.n + ' trips', rows: [{ k: 'Without LICM', v: a }, { k: 'With LICM', v: b, hl: st.licm }, { k: 'Saved', sub: 'one multiply per trip', v: a - b }, { k: 'Result s', v: runLoop(loopProg(st.licm), st.n).s }], foot: 'Next level: <code>t1 * i</code> grows by <code>t1</code> each trip, so it can become an addition (<i>induction-variable</i> strength reduction).' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Inlining', tag: 'Concept',
        body: `<p><b>Inlining</b> pastes a function's body into the caller. That removes the call and return, and it also lets the other passes see across the boundary. <code>sq(5)</code> becomes <code>5 * 5</code>, which folds to <code>25</code>.</p>
               <p>Press Inline, then Fold.</p>`,
        note: ['The catch', 'Every inlined copy makes the program bigger. Compilers inline small or hot functions and call the rest. Bloated code can miss the instruction cache.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const S = st.inl;
            const main = S === 0 ? ['t1 = call sq, 5', 't2 = call sq, x', 't3 = t1 + t2', 'return t3'] : S === 1 ? ['t1 = 5 * 5', 't2 = x * x', 't3 = t1 + t2', 'return t3'] : ['t2 = x * x', 't3 = t2 + 25', 'return t3'];
            let s = `<text class="m" x="40" y="40">fn main(x: int)</text><text class="m" x="420" y="40">fn sq(v: int)</text>`;
            s += `<rect class="bx alt" x="30" y="52" width="300" height="${main.length * 44 + 20}" rx="12"/>`;
            main.forEach((l, i) => {
              const y = 64 + i * 44, call = /call/.test(l), mv = S === 1 && i < 2;
              s += `<g class="${mv ? 'slide' : S === 2 && i < 2 ? 'pop' : ''}" ${mv ? `style="--dx:${390}px;--dy:${(1 - i) * 44}px"` : ''}><rect class="bx ${call ? 'hi' : mv || (S === 2 && i === 1) ? 'ac' : ''}" x="44" y="${y}" width="272" height="36" rx="8"/><text class="m" x="58" y="${y + 23}">${esc(l)}</text></g>`;
              if (call) s += `<path class="ed hi dash" d="M318 ${y + 18}C380 ${y + 18} 360 112 410 112" marker-end="url(#bkAh)"/>`;
            });
            const fade = S > 0;
            s += `<g class="${fade ? 'dead' : ''}"><rect class="bx alt" x="410" y="52" width="240" height="128" rx="12"/>`;
            ['v = param', 't = v * v', 'return t'].forEach((l, i) => s += `<rect class="bx" x="424" y="${64 + i * 38}" width="212" height="30" rx="7"/><text class="m" x="438" y="${84 + i * 38}">${l}</text>`);
            s += '</g>';
            if (fade) s += `<text class="s" x="420" y="200">${S === 1 ? 'no calls left: sq can be dropped' : 'sq deleted (if nothing else calls it)'}</text>`;
            const ex = [14, 6, 4][S], sz = [7, 4, 3][S];
            s += `<text class="t" x="40" y="${280}">executed</text><rect class="bx on" x="140" y="268" width="${ex * 30}" height="18" rx="5"/><text class="s" x="${148 + ex * 30}" y="281">${ex} instructions</text>`;
            s += `<text class="t" x="40" y="${312}">code size</text><rect class="bx acc" x="140" y="300" width="${sz * 30}" height="18" rx="5"/><text class="s" x="${148 + sz * 30}" y="313">${sz} instructions</text>`;
            api.svg(SVG(680, 340, s)); api.refresh();
          };
          ov(api, `<button class="sbtn pri" data-a="inl">Inline sq</button><button class="sbtn" data-a="fold">Fold &amp; propagate</button><button class="sbtn" data-a="rs">Reset</button>`, a => {
            if (a === 'inl' && st.inl === 0) { st.inl = 1; api.toast('Both calls replaced by the body of <b>sq</b>'); }
            else if (a === 'fold') { if (st.inl === 0) return api.toast('Inline first: folding can\'t see inside a call'); if (st.inl === 1) { st.inl = 2; api.toast('<b>5 * 5</b> folded to 25'); } }
            else if (a === 'rs') st.inl = 0;
            draw();
          });
          draw();
        },
        code: st => ({ title: 'Mini source', lines: ['fn sq(v: int): int { return v * v; }', '', 'fn main(x: int): int {', st.inl === 2 ? '  return x * x + 25;      // what the compiler sees' : st.inl === 1 ? '  return 5 * 5 + x * x;   // after inlining' : '  return sq(5) + sq(x);', '}'].map(src), hl: [3] }),
        panel: st => ({ title: ['Original', 'Inlined', 'Inlined + folded'][st.inl], rows: [{ k: 'Calls executed', v: [2, 0, 0][st.inl] }, { k: 'Instructions executed', sub: 'call + return ≈ 2 each', v: [14, 6, 4][st.inl], hl: true }, { k: 'Multiplies', v: [2, 2, 1][st.inl] }], foot: 'gcc and clang inline aggressively at -O2. <code>static inline</code> is only a hint.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Pass ordering matters', tag: 'Play',
        body: `<p>A real compiler runs dozens of passes in a fixed <b>pipeline</b>. LLVM's -O2 has around a hundred. The <b>order</b> matters: DCE run too early finds nothing, because the propagation passes haven't yet made the code dead.</p>
               <p>Build a pipeline by clicking passes (each runs once), or try the two presets.</p>`,
        note: ['The phase-ordering problem', 'No single order is best for every program, which is why compilers repeat cheap passes. Picking orders automatically is still a research topic.'],
        scene(api) {
          const st = api.st, T = timers(api);
          const draw = () => {
            const seq = st.seq, R = runSeq(seq), show = Math.min(st.shown, seq.length - 1);
            let s = `<text class="h" x="30" y="28">PIPELINE (${seq.length}/10) · click a pass below to add it</text>`;
            const cw = 62;
            seq.forEach((k, i) => {
              const x = 30 + i * cw, on = i <= show;
              s += `<rect x="${x}" y="40" width="${cw - 6}" height="26" rx="7" fill="${TAGC[k]}" opacity="${on || st.shown < 0 ? 1 : .35}"/><text class="s mid" x="${x + cw / 2 - 3}" y="57" style="fill:#17181c">${PASS[k].s.replace('ConstProp', 'CProp').replace('CopyProp', 'Copy').replace('Strength', 'SR')}</text>`;
              const c = st.shown < 0 ? null : on ? R.counts[i] : null, h = c == null ? 0 : c / 9 * 110;
              s += `<rect class="bx alt" x="${x + 8}" y="84" width="${cw - 22}" height="110" rx="4"/>${c != null ? `<rect class="bx ${c <= 4 ? 'acc' : 'on'} pop" x="${x + 8}" y="${194 - h}" width="${cw - 22}" height="${h}" rx="4"/><text class="s mid" x="${x + cw / 2 - 3}" y="${188 - h}">${c}</text>` : ''}`;
            });
            if (!seq.length) s += `<text class="s" x="30" y="140">empty pipeline: add passes with the buttons</text>`;
            const done = st.shown >= seq.length - 1 && seq.length, fin = done ? live(R.p) : live(P0());
            s += `<text class="h" x="30" y="226">${done ? 'RESULT · ' + fin.length + ' INSTRUCTIONS' : 'START · 9 INSTRUCTIONS'}</text>`;
            fin.forEach((I, i) => { const col = i % 2, row = i >> 1, x = 30 + col * 310, y = 236 + row * 34; s += `<rect class="bx ${done ? 'ac' : 'alt'}" x="${x}" y="${y}" width="296" height="28" rx="6"/><text class="m" x="${x + 12}" y="${y + 19}">${esc(fmt(I))}</text>`; });
            api.svg(SVG(680, 236 + 5 * 34 + 6, s)); api.refresh();
          };
          const play = () => { T.clear(); st.shown = -1; draw(); let i = 0; T.every(420, () => { st.shown = i++; draw(); if (i >= st.seq.length) { T.clear(); const n = live(runSeq(st.seq).p).length; api.toast(n <= 4 ? `<b>${n}</b> instructions: a great order` : `Stuck at <b>${n}</b>. Try another order`); } }); };
          const pb = ORDER.map(k => `<button class="sbtn" data-a="+${k}" style="border-color:${TAGC[k]}">+ ${PASS[k].s}</button>`).join('');
          ov(api, `<button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="good">Preset: good</button><button class="sbtn" data-a="bad">Preset: DCE first</button><button class="sbtn" data-a="clr">Clear</button>`, a => {
            if (a === 'run') return play();
            T.clear(); st.shown = -1;
            if (a === 'good') { st.seq = GOOD.slice(); return play(); } if (a === 'bad') { st.seq = BAD.slice(); return play(); }
            if (a === 'clr') st.seq = [];
            draw();
          }, 'top');
          const o2 = document.createElement('div'); o2.className = 'overlay bottom'; o2.innerHTML = pb; api.stage.parentElement.appendChild(o2); api.onLeave(() => o2.remove());
          o2.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; T.clear(); if (st.seq.length < 10) st.seq.push(b.dataset.a.slice(1)); st.shown = -1; draw(); });
          draw();
        },
        code: () => {
          const L = [['push rbp', 'imul edi, edi'], ['mov rbp, rsp', 'mov eax, edi'], ['mov DWORD PTR [rbp-4], edi', 'ret'], ['mov eax, DWORD PTR [rbp-4]', ''], ['imul eax, eax', ''], ['pop rbp', ''], ['ret', '']];
          const sm = h => `<span style="font-size:11.5px">${h}</span>`;
          return { title: 'int sq(int x) { return x * x; }', lines: [sm('<span class="c">; gcc -O0                    │ ; gcc -O2</span>'), ...L.map(([a, b]) => sm(asm(a).replace(/$/, '') + ' '.repeat(Math.max(1, 28 - a.length)) + '<span class="c" style="font-style:normal">│</span> ' + asm(b)))], hl: [0] };
        },
        panel: st => { const R = runSeq(st.seq); return { title: 'Your pipeline', rows: [{ k: 'Passes', v: st.seq.length }, { k: 'Start', v: '9 instr' }, { k: 'End', v: live(R.p).length + ' instr', hl: true }], foot: 'Code panel: real gcc output. -O0 keeps every variable in memory; -O2 does register allocation, folding and much more: 7 lines become 3.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Undefined behaviour', tag: 'Deep dive',
        body: `<p>In C, signed overflow is <b>undefined behaviour</b> (UB): the standard says a correct program never does it. So the optimiser may <b>assume it never happens</b>. Then <code>x + 1 > x</code> is simply true.</p>
               <p>Slide <code>x</code> to <code>INT_MAX</code>. Real hardware wraps around, but gcc has already decided the answer.</p>`,
        note: ['A real bug', 'In 2009 gcc deleted a null check in a Linux driver, because the pointer had already been dereferenced a line earlier. The bug became exploitable. The kernel now builds with <b>-fno-delete-null-pointer-checks</b>.'],
        scene(api) {
          const st = api.st;
          const val = () => st.ux >= 1000 ? INT_MAX : Math.round(INT_MIN + st.ux / 1000 * 4294967295);
          const draw = () => {
            let s = '';
            if (st.ub === 'ovf') {
              const x = val(), x1 = (x + 1) | 0, cx = 190, cy = 200, r = 130;
              const ang = v => (-90 + (v - INT_MIN) / 4294967296 * 360) * Math.PI / 180, pt = (v, rr = r) => [cx + rr * Math.cos(ang(v)), cy + rr * Math.sin(ang(v))];
              s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)" stroke-width="14"/><text class="h mid" x="${cx}" y="28">32-BIT INTEGERS AS A RING</text>`;
              s += `<text class="s end" x="${cx - 10}" y="${cy - r - 14}">INT_MAX</text><text class="s" x="${cx + 10}" y="${cy - r - 14}">INT_MIN</text><text class="s mid" x="${cx}" y="${cy + r + 26}">0</text><line x1="${cx}" y1="${cy - r - 10}" x2="${cx}" y2="${cy - r + 10}" stroke="var(--bad)" stroke-width="2"/>`;
              const [ax, ay] = pt(x), [bx, by] = pt(x1, r - 24);
              s += `<circle cx="${ax}" cy="${ay}" r="11" fill="#4d8dff" stroke="var(--ink)" stroke-width="1.5"/><text class="s mid" x="${ax}" y="${ay + 4}" style="fill:#fff">x</text>`;
              s += `<circle cx="${bx}" cy="${by}" r="11" fill="var(--on)" stroke="var(--ink)" stroke-width="1.5"/><text class="s mid" x="${cx + (bx - cx) * 0.7}" y="${cy + (by - cy) * 0.7 + 4}">x+1</text>`;
              s += `<text class="m mid" x="${cx}" y="${cy - 6}">x = ${x.toLocaleString('en-US')}</text><text class="m mid" x="${cx}" y="${cy + 16}">x+1 wraps to ${x1.toLocaleString('en-US')}</text>`;
              const wrapAns = x1 > x;
              [['In mathematics', 'true', true], ['Add, then compare (wraps)', String(wrapAns), wrapAns], ['gcc, even at -O0', 'true (returns 1)', true]].forEach(([k, v, ok], i) => {
                const y = 70 + i * 92;
                s += `<rect class="bx ${ok ? 'ac' : 'bad'}" x="370" y="${y}" width="280" height="76" rx="12"/><text class="t" x="386" y="${y + 26}">${k}</text><text class="mb" x="386" y="${y + 54}" style="fill:${ok ? 'var(--accent)' : 'var(--bad)'}">x + 1 > x → ${v}</text>`;
              });
            } else {
              const nul = st.np === 'null';
              s += `<text class="m" x="40" y="34">int nul(int *p) { int v = *p; if (!p) return 0; return v; }</text>`;
              [['-O0: as written', ['v = *p', 'if (!p) return 0', 'return v'], false], ['-O2: check deleted', ['v = *p', 'if (!p) return 0', 'return v'], true]].forEach(([t, L, opt], c) => {
                const x = 40 + c * 320;
                s += `<text class="b" x="${x}" y="74">${t}</text>`;
                L.forEach((l, i) => {
                  const y = 92 + i * 56, gone = opt && i === 1, crash = nul && i === 0;
                  s += `<g class="${gone ? 'dead' : ''}"><rect class="bx ${crash ? 'bad' : gone ? '' : 'ac'}" x="${x}" y="${y}" width="280" height="40" rx="9"/><text class="m" x="${x + 14}" y="${y + 25}">${esc(l)}</text></g>`;
                  if (gone) s += `<line class="strike" x1="${x + 10}" y1="${y + 20}" x2="${x + 270}" y2="${y + 20}"/>`;
                  if (i < 2) s += `<path class="ed" d="M${x + 140} ${y + 42}v12" marker-end="url(#bkA)"/>`;
                });
                s += `<text class="t" x="${x}" y="276">${nul ? '💥 crashes at *p: the check is never reached' : 'p is valid: returns *p'}</text>`;
              });
              s += `<text class="s" x="40" y="316">The compiler's reasoning: "*p already ran, so p cannot be NULL here, so the if is dead code."</text>`;
            }
            api.svg(SVG(680, st.ub === 'ovf' ? 360 : 336, s)); api.refresh();
          };
          const ctl = () => st.ub === 'ovf'
            ? `<button class="sbtn" data-a="np">Example: null check</button><span class="slider">x <input type="range" min="0" max="1000" value="${st.ux}" data-x></span><button class="sbtn" data-a="five">x = 5</button><button class="sbtn pri" data-a="max">x = INT_MAX</button>`
            : `<button class="sbtn" data-a="ovf">Example: overflow</button><button class="sbtn ${st.np === 'ok' ? 'pri' : ''}" data-a="ok">p → valid int</button><button class="sbtn ${st.np === 'null' ? 'pri' : ''}" data-a="null">p = NULL</button>`;
          const wire = () => { const i = o.querySelector('[data-x]'); if (i) i.oninput = () => { st.ux = +i.value; draw(); }; };
          const o = ov(api, ctl(), a => {
            if (a === 'np' || a === 'ovf') st.ub = a; if (a === 'five') st.ux = 500; if (a === 'max') { st.ux = 1000; api.toast('Hardware says <b>false</b>. gcc already compiled it to <b>return 1</b>'); }
            if (a === 'ok' || a === 'null') st.np = a;
            o.innerHTML = ctl(); wire(); draw();
          });
          wire(); draw();
        },
        code: st => st.ub === 'ovf'
          ? { title: 'Real gcc output', lines: ['int ovf(int x) { return x + 1 > x; }'].map(src).concat(['', '; gcc -O2', 'ovf:', '  mov eax, 1      ; always true!', '  ret'].map(asm)), hl: [4] }
          : { title: 'Real gcc output', lines: ['int nul(int *p) {', '  int v = *p;', '  if (!p) return 0;', '  return v;', '}'].map(src).concat(['; gcc -O2: the if is gone', 'nul:', '  mov eax, DWORD PTR [rdi]', '  ret'].map(asm)), hl: [2, 5] },
        panel: st => ({ title: 'UB lets compilers assume', rows: [{ k: 'Signed overflow', v: 'never happens' }, { k: 'Dereferenced pointer', v: 'not NULL', hl: st.ub !== 'ovf' }, { k: 'Array index', v: 'in bounds' }, { k: 'Loops without side effects', v: 'terminate' }], foot: 'Want wrapping? Use <code>unsigned</code>, or build with <code>-fwrapv</code>. Find UB with <code>-fsanitize=undefined</code>.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Optimisers chain small, safe rewrites: fold, propagate, eliminate, reduce, hoist, inline. Each pass opens doors for the next. Next: the <b>dataflow analysis</b> that tells them what is safe. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'Which pass removes <code>k = a - 8</code> when <code>k</code> is never read?', o: ['Constant folding', 'Dead code elimination', 'Strength reduction', 'Inlining'], a: 1, why: 'DCE deletes instructions whose results are never used.' },
          { q: 'gcc compiles <code>x * 9</code> to <code>lea eax, [rdi+rdi*8]</code>. That is…', o: ['Loop-invariant code motion', 'Strength reduction', 'Copy propagation', 'Undefined behaviour'], a: 1, why: 'A multiply is replaced by a cheaper address calculation: x + 8x.' },
          { q: 'Why may gcc turn <code>x + 1 > x</code> into <code>true</code>?', o: ['ints never overflow on x86', 'Signed overflow is undefined, so it may assume it never happens', 'It is a gcc bug', 'Because of LICM'], a: 1, why: 'UB rules let the optimiser reason as if overflow can\'t occur.' },
        ],
        scene(api) { const on = {}; ORDER.forEach(k => on[k] = true); api.svg(listing(runFix(on))); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Fold / propagate', sub: 'compute early', v: '4*2 → 8' }, { k: 'CSE / DCE', sub: 'reuse, delete', v: '9 → 4 lines' }, { k: 'Strength reduction', sub: 'cheaper ops', v: 'x*8 → x<<3' }, { k: 'LICM', sub: 'hoist out of loops', v: 'n× → 1×' }, { k: 'Inlining', sub: 'enables the rest', v: 'sq(5) → 25' }, { k: 'UB', sub: 'licence to assume', v: 'x+1>x → 1' }], foot: 'Next up: <b>dataflow analysis</b>, how a compiler knows which values are live.' }),
      },
    ],
  });
})();
