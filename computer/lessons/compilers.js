// Lesson · From Code to Machine
(() => {
  const css = document.createElement('style');
  css.textContent = `
    .cc-flat text{font:600 13px var(--sans);fill:var(--ink)} .cc-flat .sm{font:500 12px var(--sans);fill:var(--ink2)} .cc-flat .mono{font:600 12.5px var(--mono)}
    .cc-flat .src{font:700 24px var(--mono)} .cc-flat .lead{fill:none;stroke:var(--ink3);stroke-width:1.4;stroke-dasharray:3 3}
    .cc-flat .chip rect{stroke:var(--ink);stroke-width:1.5} .cc-flat .cv{font:800 17px var(--mono);fill:#fff} .cc-flat .ck{font:700 9.5px var(--sans);letter-spacing:.08em;fill:rgba(255,255,255,.85)}
    .cc-flat .pop{animation:ccpop .35s cubic-bezier(.2,1.6,.4,1)} @keyframes ccpop{from{transform:scale(.7);opacity:0}}
    .cc-flat .edge{stroke:var(--ink3);stroke-width:2}
    .cc-flat .nd{cursor:pointer} .cc-flat .nd circle,.cc-flat .nd rect{stroke:var(--ink);stroke-width:1.6;transition:fill .2s} .cc-flat .nd text{font:800 15px var(--mono);fill:#fff;pointer-events:none}
    .cc-flat .nd.op circle,.cc-flat .nd.op rect{fill:#f4a51c} .cc-flat .nd.op text{fill:#2a1d00} .cc-flat .nd.as circle,.cc-flat .nd.as rect{fill:#b48cff} .cc-flat .nd.nm circle,.cc-flat .nd.nm rect{fill:#3ccf6e} .cc-flat .nd.vr circle,.cc-flat .nd.vr rect{fill:#4d8dff}
    .cc-flat .nd.hi circle,.cc-flat .nd.hi rect{stroke:var(--bad);stroke-width:4} .cc-flat .nd.fd circle,.cc-flat .nd.fd rect{fill:#16867d} .cc-flat .nd:hover circle,.cc-flat .nd:hover rect{stroke-width:3}
    .cc-flat .reg rect{fill:var(--panel);stroke:var(--line);stroke-width:1.5} .cc-flat .reg.hi rect{fill:var(--on-soft);stroke:var(--on);stroke-width:2}
    .cc-flat .rk{font:600 11.5px var(--mono);fill:var(--ink2)} .cc-flat .rv{font:800 18px var(--mono);fill:var(--ink)}
    .cc-flat .byte{fill:var(--panel2);stroke:var(--line)} .cc-flat .byte.on{fill:var(--on);stroke:var(--ink)}
    .cc-flat .track{fill:var(--panel2);stroke:var(--line)} .cc-flat .fill{transition:width .04s linear}
    .cc-flat .fill.interp{fill:#4d8dff} .cc-flat .fill.compile{fill:var(--ink3)} .cc-flat .fill.native,.cc-flat .fill.done{fill:#3ccf6e}
  `;
  document.head.appendChild(css);

  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const timers = api => {
    const ids = []; const clear = () => { ids.forEach(i => { clearTimeout(i); clearInterval(i); }); ids.length = 0; };
    api.onLeave(clear);
    return { after: (ms, f) => ids.push(setTimeout(f, ms)), every: (ms, f) => { const i = setInterval(f, ms); ids.push(i); return i; }, clear };
  };
  const paint = (api, html) => { const had = api.stage.querySelector('svg.scene'); api.svg(html); if (had) api.stage.querySelector('svg.scene').style.animation = 'none'; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const fixWS = L => { L.steps.forEach(S => { if (S.code) { const f = S.code; S.code = st => { const c = f(st); c.lines = c.lines.map(l => l.replace(/(^|>)( +)(?=<|$)/g, (m, a, sp) => a + ' '.repeat(sp.length))); return c; }; } }); return L; };

  // ---------- a tiny real compiler: lexer → parser → folder → x86-64 code generator ----------
  const TK = { '+': 'PLUS', '-': 'MINUS', '*': 'STAR', '=': 'ASSIGN', '(': 'LPAREN', ')': 'RPAREN' };
  function lex(src) {
    const out = []; let i = 0, m;
    while (i < src.length) {
      const c = src[i], rest = src.slice(i);
      if (/\s/.test(c)) { i++; continue; }
      if ((m = /^[A-Za-z_]\w*/.exec(rest))) { out.push({ k: 'IDENT', v: m[0], at: i }); i += m[0].length; continue; }
      if ((m = /^\d+/.exec(rest))) { out.push({ k: 'NUMBER', v: m[0], at: i }); i += m[0].length; continue; }
      out.push({ k: TK[c] || 'ERROR', v: c, at: i }); i++;
    }
    return out;
  }
  function parse(toks) {
    let p = 0, id = 0;
    const node = o => (o.id = id++, o), peek = () => toks[p];
    const bad = t => new Error(t ? `unexpected "${t.v}"` : 'the expression ends too early');
    function factor() {
      const t = peek(); if (!t) throw bad();
      if (t.k === 'NUMBER') { p++; if (+t.v > 2147483647) throw new Error('number too big for 32 bits'); return node({ t: 'num', v: +t.v }); }
      if (t.k === 'IDENT') { p++; return node({ t: 'var', n: t.v }); }
      if (t.k === 'LPAREN') { p++; const e = expr(); if (!peek() || peek().k !== 'RPAREN') throw new Error('missing ")"'); p++; return e; }
      throw bad(t);
    }
    function term() { let l = factor(); while (peek() && peek().k === 'STAR') { p++; l = node({ t: 'bin', op: '*', l, r: factor() }); } return l; }
    function expr() { let l = term(); while (peek() && (peek().k === 'PLUS' || peek().k === 'MINUS')) { const op = toks[p++].v; l = node({ t: 'bin', op, l, r: term() }); } return l; }
    try {
      const err = toks.find(t => t.k === 'ERROR'); if (err) throw new Error(`"${err.v}" is not part of this language`);
      let ast;
      if (toks[0] && toks[0].k === 'IDENT' && toks[1] && toks[1].k === 'ASSIGN') { p = 2; ast = expr(); ast = node({ t: 'assign', n: toks[0].v, e: ast }); }
      else ast = expr();
      if (p < toks.length) throw bad(toks[p]);
      return { ast };
    } catch (e) { return { err: e.message }; }
  }
  const evop = (op, a, b) => (op === '+' ? a + b : op === '-' ? a - b : Math.imul(a, b)) | 0;
  function fold(n) {
    if (n.t === 'assign') return { ...n, e: fold(n.e) };
    if (n.t !== 'bin') return n;
    const l = fold(n.l), r = fold(n.r);
    return l.t === 'num' && r.t === 'num' ? { t: 'num', v: evop(n.op, l.v, r.v), id: n.id, folded: true } : { ...n, l, r };
  }
  const OPX = {
    '+': { name: 'add', imm8: [0x83, 0xC0], imm32: [0x05], m: [0x03], rr: [0x01, 0xD0] },
    '-': { name: 'sub', imm8: [0x83, 0xE8], imm32: [0x2D], m: [0x2B], rr: [0x29, 0xD0] },
    '*': { name: 'imul', imm8: [0x6B, 0xC0], imm32: [0x69, 0xC0], m: [0x0F, 0xAF], rr: [0x0F, 0xAF, 0xC2] },
  };
  function codegen(ast) {
    const vars = {}, list = [];
    const slot = n => { if (!(n in vars)) vars[n] = -4 * (Object.keys(vars).length + 1); };
    const walk = n => { if (n.t === 'assign') { slot(n.n); walk(n.e); } else if (n.t === 'var') slot(n.n); else if (n.t === 'bin') { walk(n.l); walk(n.r); } };
    walk(ast);
    const le = v => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255], d8 = n => vars[n] & 255, mem = n => `[rbp${vars[n]}]`;
    const E = (asm, bytes, n, run) => list.push({ asm, bytes, node: n.id, run });
    const gen = n => {
      if (n.t === 'num') E(`mov eax, ${n.v}`, [0xB8, ...le(n.v)], n, s => { s.eax = n.v; });
      else if (n.t === 'var') E(`mov eax, ${mem(n.n)}`, [0x8B, 0x45, d8(n.n)], n, s => { s.eax = s.mem[n.n]; });
      else if (n.t === 'assign') { gen(n.e); E(`mov ${mem(n.n)}, eax`, [0x89, 0x45, d8(n.n)], n, s => { s.mem[n.n] = s.eax; }); }
      else {
        const O = OPX[n.op], r = n.r;
        if (r.t === 'num') { gen(n.l); const v = r.v, small = v >= -128 && v <= 127; E(n.op === '*' ? `imul eax, eax, ${v}` : `${O.name} eax, ${v}`, small ? [...O.imm8, v & 255] : [...O.imm32, ...le(v)], n, s => { s.eax = evop(n.op, s.eax, v); }); }
        else if (r.t === 'var') { gen(n.l); E(`${O.name} eax, ${mem(r.n)}`, [...O.m, 0x45, d8(r.n)], n, s => { s.eax = evop(n.op, s.eax, s.mem[r.n]); }); }
        else { gen(r); E('push rax', [0x50], n, s => { s.stack.push(s.eax); }); gen(n.l); E('pop rdx', [0x5A], n, s => { s.edx = s.stack.pop(); }); E(`${O.name} eax, edx`, O.rr, n, s => { s.eax = evop(n.op, s.eax, s.edx); }); }
      }
    };
    gen(ast);
    return { list, vars, size: list.reduce((a, i) => a + i.bytes.length, 0) };
  }
  const hx = b => b.map(x => x.toString(16).toUpperCase().padStart(2, '0')).join(' ');

  // ---------- drawing helpers ----------
  const label = n => n.t === 'num' ? String(n.v) : n.t === 'var' ? n.n : n.t === 'assign' ? n.n + ' =' : n.op;
  const kids = n => n.t === 'bin' ? [n.l, n.r] : n.t === 'assign' ? [n.e] : [];
  const nodeText = n => n.t === 'num' ? String(n.v) : n.t === 'var' ? n.n : n.t === 'assign' ? `${n.n} = ${nodeText(n.e)}` : `${wrap(n.l, n)} ${n.op} ${wrap(n.r, n, true)}`;
  const prec = n => n.t === 'bin' ? (n.op === '*' ? 2 : 1) : 3;
  const wrap = (c, p, right) => prec(c) < prec(p) || (right && prec(c) === prec(p) && p.op !== '+' && p.op !== '*') ? `(${nodeText(c)})` : nodeText(c);
  function countNodes(n) { return 1 + kids(n).reduce((a, k) => a + countNodes(k), 0); }
  // tree as SVG group, fitted into box (x,y,w,h)
  function treeSVG(ast, box, o = {}) {
    const pos = new Map(); let leaf = 0, depth = 0;
    const lay = (n, d) => { depth = Math.max(depth, d); const k = kids(n); if (!k.length) pos.set(n, [leaf++, d]); else { k.forEach(c => lay(c, d + 1)); const xs = k.map(c => pos.get(c)[0]); pos.set(n, [(Math.min(...xs) + Math.max(...xs)) / 2, d]); } };
    lay(ast, 0);
    const [bx, by, bw, bh] = box, sx = Math.min(78, bw / Math.max(1, leaf)), sy = Math.min(70, bh / Math.max(1, depth + 1)), ox = bx + (bw - sx * (leaf - 1)) / 2, P = n => { const [i, d] = pos.get(n); return [ox + i * sx, by + 26 + d * sy]; };
    let s = '';
    pos.forEach((_, n) => kids(n).forEach(c => { const [x1, y1] = P(n), [x2, y2] = P(c); s += `<line class="edge" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }));
    pos.forEach((_, n) => { const [x, y] = P(n), r = n.t === 'assign' ? 26 : 21, hi = o.hi === n.id, cls = n.t === 'bin' ? 'op' : n.t === 'assign' ? 'as' : n.t === 'num' ? 'nm' : 'vr';
      const lw = Math.max(2 * r, label(n).length * 9.5 + 18), shape = n.t === 'assign' || lw > 2 * r + 1 ? `<rect x="${x - lw / 2}" y="${y - 20}" width="${lw}" height="40" rx="20"/>` : `<circle cx="${x}" cy="${y}" r="${r}"/>`;
      s += `<g class="nd ${cls} ${hi ? 'hi' : ''} ${n.folded ? 'fd' : ''}" data-id="n${n.id}">${shape}<text x="${x}" y="${y + 5}" text-anchor="middle">${esc(label(n))}</text></g>`; });
    return s;
  }
  const findNode = (n, id) => n.id === id ? n : kids(n).map(k => findNode(k, id)).find(Boolean);
  const KCOL = { IDENT: '#4d8dff', NUMBER: '#3ccf6e', PLUS: '#f4a51c', MINUS: '#f4a51c', STAR: '#f4a51c', ASSIGN: '#b48cff', LPAREN: '#9aa3b5', RPAREN: '#9aa3b5', ERROR: '#ff5a5a' };
  const compileAll = (src, doFold) => { const toks = lex(src), P = parse(toks); if (P.err) return { toks, err: P.err }; const ast = doFold ? fold(P.ast) : P.ast; return { toks, ast, raw: P.ast, code: codegen(ast) }; };
  const asmLines = (C, hl) => ({ lines: C.code.list.map(i => `<span class="n">${hx(i.bytes).padEnd(15, ' ')}</span> ${i.asm.replace(/^(\w+)/, '<span class="k">$1</span>')}`), hl });
  const inputBar = (api, st, key = 'src', w = 300) => {
    const o = api.overlay(`<input class="sinput" id="src" value="${esc(st[key])}" spellcheck="false" autocomplete="off" style="width:${w}px;font-size:18px">`, 'top');
    return o.querySelector('#src');
  };

  // ---------- step 6: interpreter vs compiler vs JIT ----------
  const RUNNERS = [
    ['Interpreter', 'reads and runs each line, every time', n => [['interp', 50 * n, n]]],
    ['Compiler (ahead of time)', 'translate everything first, then run', n => [['compile', 30000, 0], ['native', n, n]]],
    ['JIT compiler', 'interpret, spot the hot loop, compile it', n => { const a = Math.min(n, 1000); return n > 1000 ? [['interp', 50 * a, a], ['compile', 3000, 0], ['native', 1.5 * (n - a), n - a]] : [['interp', 50 * a, a]]; }],
  ];
  const progressAt = (ph, t) => { let tt = 0, it = 0, cur = 'done'; for (const [k, d, n] of ph) { if (t < tt + d) { it += n * (t - tt) / d; cur = k; return [it, cur]; } tt += d; it += n; } return [it, 'done']; };
  const total = ph => ph.reduce((a, p) => a + p[1], 0);
  const NS = [10, 100, 1000, 10000, 100000, 1000000];

  Course.register(fixWS({
    id: 'compilers',
    state: () => ({ src: 'x = 2 + 3 * y', pipe: -1, sel: null, ip: 0, yv: 4, fsrc: 'secs = 60 * 60 * h', fold: true, nI: 2, raceT: 0, link: 0, stat: false }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'From text to machine bytes', tag: 'Play',
        body: `<p>The CPU only runs <b>machine code</b>: bytes like the TINY-8 instructions you met earlier. You write text like <code>x = 2 + 3 * y</code>. A <b>compiler</b> translates one into the other.</p>
               <p>It works like a factory line: <b>lexer</b>, <b>parser</b>, <b>code generator</b>. Type an expression and press Play.</p>`,
        note: ['First compiler', 'Grace Hopper\'s team built one of the first compilers, A-0, in 1952. Many people at the time didn\'t believe a computer could write its own programs.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const ST = [['SOURCE', 'text'], ['LEXER', 'tokens'], ['PARSER', 'tree'], ['CODE GEN', 'assembly'], ['BYTES', 'machine code']];
          const draw = () => {
            const C = compileAll(st.src, false);
            Iso.reset(30);
            let s = Iso.box(-.4, -.4, -.4, 15.2, 4.4, .4, { cls: 'board' });
            s += Iso.box(.2, 1.3, 0, 14, 1.2, .2, { cls: 'plain' });
            ST.forEach((S, i) => { const x = .3 + i * 2.9, on = st.pipe >= i; s += Iso.box(x, .4, .2, 2.1, 1.6, 1.3, { cls: on ? 'on' : '', extra: Iso.textL(x + 1.05, 2, .85, S[0], '', 10) }); });
            if (st.pipe >= 0 && st.pipe < 5) { const x = .3 + st.pipe * 2.9 + .65; s += Iso.box(x, 2.3, .2, .8, .8, .8, { cls: 'pop', extra: '' }); }
            const out = C.err ? ['error: ' + C.err] : [st.src, C.toks.length + ' tokens', countNodes(C.raw) + '-node tree', C.code.list.length + ' instructions', C.code.size + ' bytes'];
            if (st.pipe >= 0) { const i = Math.min(st.pipe, C.err ? 0 : 4); s += Iso.pill(.3 + i * 2.9 + 1.05, 1.2, 1.5, C.err && st.pipe > 0 ? out[0] : out[i], C.err && st.pipe > 0 ? 'on' : 'acc', 38); }
            paint(api, Iso.svg(s, 30)); api.refresh();
          };
          const inp = inputBar(api, st);
          inp.oninput = () => { st.src = inp.value; t.clear(); st.pipe = -1; draw(); };
          const o2 = document.createElement('button'); o2.className = 'sbtn pri'; o2.textContent = '▶ Play'; api.stage.parentElement.querySelector('#overlay').appendChild(o2);
          o2.onclick = () => { t.clear(); st.pipe = 0; draw(); const go = () => { const C = compileAll(st.src, false); if (C.err && st.pipe >= 1) { api.toast('The compiler stopped: syntax error'); return; } if (st.pipe < 4) { st.pipe++; draw(); t.after(1000, go); } else api.toast(`${C.code.size} bytes the CPU can run`); }; t.after(900, go); };
          draw();
        },
        code: st => { const C = compileAll(st.src, false); if (C.err) return { title: 'Compiler output', lines: ['<span class="c">// error: ' + esc(C.err) + '</span>'], hl: [0] };
          return Object.assign({ title: 'Final output (x86-64)' }, asmLines(C, [])); },
        panel: st => { const C = compileAll(st.src, false);
          return { title: 'Each stage\'s output', rows: C.err ? [{ k: 'Error', v: esc(C.err), hl: true }] : [{ k: 'Lexer', v: C.toks.length + ' tokens', hl: st.pipe === 1 }, { k: 'Parser', v: countNodes(C.raw) + ' nodes', hl: st.pipe === 2 }, { k: 'Code gen', v: C.code.list.length + ' instr.', hl: st.pipe === 3 }, { k: 'Machine code', v: C.code.size + ' bytes', hl: st.pipe === 4 }],
            foot: 'Real compilers like GCC, Clang and Rust\'s have the same stages, plus a big <b>optimiser</b> in the middle. This one is real too: those bytes would run on an x86-64 CPU.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'The lexer: chop into tokens', tag: 'Play',
        body: `<p>First the <b>lexer</b> reads characters and groups them into <b>tokens</b>, the "words" of the language: names, numbers, operators. Spaces are thrown away.</p>
               <p>Edit the text. Try a typo like <code>$</code> or a long name.</p>`,
        note: ['Like reading', 'You do this without thinking: you see "cat sat" as two words, not seven letters. The lexer gives the computer that same first step.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const toks = lex(st.src), W = 640;
            let s = `<svg class="scene cc-flat" viewBox="0 0 ${W} 360">`;
            // the source with each character tinted by its token
            const cw = 15, sx = (W - st.src.length * cw) / 2;
            [...st.src].forEach((c, i) => { const tk = toks.find(t => i >= t.at && i < t.at + t.v.length); s += `<text class="src" x="${sx + i * cw + cw / 2}" y="90" text-anchor="middle" style="fill:${tk ? KCOL[tk.k] : 'var(--ink3)'}">${c === ' ' ? '·' : esc(c)}</text>`; });
            // chips
            const widths = toks.map(t => Math.max(52, t.v.length * 11 + 26)), gap = 10, tw = widths.reduce((a, b) => a + b + gap, -gap), sc = Math.min(1, (W - 30) / tw);
            let x = (W - tw * sc) / 2;
            s += `<g transform="translate(0,0)">`;
            toks.forEach((t, i) => { const w = widths[i] * sc, cx = x + w / 2, ccx = sx + (t.at + t.v.length / 2) * cw;
              s += `<path class="lead" d="M${ccx} 100 C ${ccx} 140, ${cx} 140, ${cx} 170"/>`;
              s += `<g class="chip pop" style="transform-origin:${cx}px 200px"><rect x="${x}" y="170" width="${w}" height="56" rx="10" style="fill:${KCOL[t.k]}"/><text class="cv" x="${cx}" y="197" text-anchor="middle">${esc(t.v)}</text><text class="ck" x="${cx}" y="215" text-anchor="middle">${t.k}</text></g>`;
              x += w + gap * sc; });
            s += `</g><text class="sm" x="${W / 2}" y="290" text-anchor="middle">${toks.length} tokens${toks.some(t => t.k === 'ERROR') ? ' · <tspan style="fill:var(--bad)">error: unknown character</tspan>' : ''}</text>`;
            paint(api, s + '</svg>'); api.refresh();
          };
          const inp = inputBar(api, st);
          inp.oninput = () => { st.src = inp.value; draw(); if (lex(st.src).some(t => t.k === 'ERROR')) api.toast('The lexer doesn\'t know that symbol'); };
          draw(); setTimeout(() => inp.focus(), 50);
        },
        code: st => ({ title: 'Token stream', lines: lex(st.src).map(t => `<span class="k">${t.k.padEnd(7, ' ')}</span> <span class="s">"${esc(t.v)}"</span>   <span class="c">// at column ${t.at}</span>`), hl: lex(st.src).map((t, i) => t.k === 'ERROR' ? i : -1).filter(i => i >= 0) }),
        panel: st => { const toks = lex(st.src), c = k => toks.filter(t => t.k === k).length;
          return { title: 'Token counts', rows: [{ k: 'Names', sub: 'IDENT', v: c('IDENT') }, { k: 'Numbers', sub: 'NUMBER', v: c('NUMBER') }, { k: 'Operators', sub: '+ - * = ( )', v: toks.length - c('IDENT') - c('NUMBER') - c('ERROR') }, { k: 'Errors', v: c('ERROR'), hl: c('ERROR') > 0 }],
            foot: 'A real lexer is usually described with <b>regular expressions</b>, like <code>[A-Za-z_]\\w*</code> for names.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'The parser: build a tree', tag: 'Play',
        body: `<p>The <b>parser</b> checks the grammar and builds a <b>parse tree</b>. The tree captures meaning that flat text hides: <code>*</code> binds tighter than <code>+</code>, so <code>3 * y</code> becomes its own branch.</p>
               <p>Try the examples, or type your own. Click a node to see what it computes.</p>`,
        note: ['Grammar rules', 'This parser follows three rules: an <b>expression</b> is terms joined by + or −; a <b>term</b> is factors joined by *; a <b>factor</b> is a number, a name or ( expression ).'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const P = parse(lex(st.src)); let s = `<svg class="scene cc-flat" viewBox="0 0 640 400">`;
            if (P.err) s += `<text x="320" y="200" text-anchor="middle" style="fill:var(--bad);font-weight:700">Syntax error: ${esc(P.err)}</text>`;
            else s += treeSVG(P.ast, [20, 60, 600, 290], { hi: st.sel });
            paint(api, s + '</svg>'); api.refresh();
          };
          const inp = inputBar(api, st, 'src', 260);
          inp.oninput = () => { st.src = inp.value; st.sel = null; draw(); };
          const ov = api.stage.parentElement.querySelector('#overlay');
          ['x = 2 + 3 * y', 'x = (2 + 3) * y', 'z = a - b - c'].forEach(ex => { const b = document.createElement('button'); b.className = 'sbtn'; b.style.fontFamily = 'var(--mono)'; b.textContent = ex; b.onclick = () => { st.src = inp.value = ex; st.sel = null; draw(); }; ov.appendChild(b); });
          onClick(api, id => { st.sel = +id.slice(1); draw(); });
          draw();
        },
        code: st => ({ title: 'The grammar (recursive descent)', lines: ['<span class="k">statement</span> → NAME <span class="s">"="</span> expr', '<span class="k">expr</span>      → term ((<span class="s">"+"</span> | <span class="s">"-"</span>) term)*', '<span class="k">term</span>      → factor (<span class="s">"*"</span> factor)*', '<span class="k">factor</span>    → NUMBER | NAME | <span class="s">"("</span> expr <span class="s">")"</span>'], hl: (() => { const P = parse(lex(st.src)); if (P.err || st.sel == null) return []; const n = findNode(P.ast, st.sel); return n ? [n.t === 'assign' ? 0 : n.t === 'bin' ? (n.op === '*' ? 2 : 1) : 3] : []; })() }),
        panel: st => { const P = parse(lex(st.src)), n = !P.err && st.sel != null ? findNode(P.ast, st.sel) : null;
          return { title: 'Selected node', rows: P.err ? [{ k: 'Error', v: esc(P.err), hl: true }] : [{ k: 'Node', v: n ? esc(label(n)) : 'click one' }, { k: 'Computes', v: n ? esc(nodeText(n)) : '—', hl: !!n }, { k: 'Tree size', v: countNodes(P.ast) + ' nodes' }],
            foot: 'Notice <code>a - b - c</code>: the tree groups it as <code>(a - b) - c</code>. Grouping the other way would give a different answer.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Code generation', tag: 'Play',
        body: `<p>The <b>code generator</b> walks the tree, children first, and emits instructions. Here it targets <b>x86-64</b>, the CPU family in most PCs: same idea as TINY-8's <code>LDA</code>/<code>ADD</code>/<code>STA</code>, bigger instruction set.</p>
               <p>Step through the program and watch the registers. Drag <code>y</code> to change the input.</p>`,
        note: ['Where did x go?', 'Local variables live in the function\'s <b>stack frame</b> (remember the stack?). <code>[rbp-4]</code> means "4 bytes below the frame base pointer".'],
        scene(api) {
          const st = api.st;
          const C0 = () => compileAll(st.src, false);
          const run = C => { const ins = Object.keys(C.code.vars).filter(n => !(C.ast.t === 'assign' && C.ast.n === n)), s = { eax: 0, edx: 0, stack: [], mem: {} }; Object.keys(C.code.vars).forEach(n => s.mem[n] = 0); ins.forEach((n, k) => s.mem[n] = k === 0 ? st.yv : [2, 5, 7, 3][k % 4]); C.code.list.slice(0, st.ip).forEach(i => i.run(s)); return { s, ins }; };
          const draw = () => {
            const C = C0(); let s = `<svg class="scene cc-flat" viewBox="0 0 640 400">`;
            if (C.err) { paint(api, s + `<text x="320" y="200" text-anchor="middle" style="fill:var(--bad);font-weight:700">Fix the expression first: ${esc(C.err)}</text></svg>`); api.refresh(); return; }
            const cur = C.code.list[st.ip - 1];
            s += treeSVG(C.ast, [0, 30, 340, 330], { hi: cur ? cur.node : null });
            const { s: M, ins } = run(C);
            const box = (x, y, k, v, hi) => `<g class="reg ${hi ? 'hi' : ''}"><rect x="${x}" y="${y}" width="120" height="50" rx="9"/><text class="rk" x="${x + 12}" y="${y + 20}">${k}</text><text class="rv" x="${x + 108}" y="${y + 38}" text-anchor="end">${v}</text></g>`;
            s += `<text x="372" y="40" style="font-weight:800">CPU</text>`;
            s += box(372, 50, 'eax', M.eax, cur && /eax/.test(cur.asm.split(',')[0])) + box(500, 50, 'edx', M.edx, cur && /rdx/.test(cur.asm));
            s += `<text x="372" y="140" style="font-weight:800">stack</text>` + box(372, 150, 'pushed', M.stack.length ? M.stack.join(', ') : '—', cur && /push|pop/.test(cur.asm));
            s += `<text x="372" y="240" style="font-weight:800">memory (variables)</text>`;
            Object.keys(C.code.vars).slice(0, 4).forEach((n, k) => s += box(372 + (k % 2) * 128, 250 + Math.floor(k / 2) * 60, `${esc(n)}  [rbp${C.code.vars[n]}]`, M.mem[n], cur && cur.asm.includes(`[rbp${C.code.vars[n]}], eax`)));
            s += `<text class="sm" x="372" y="${st.ip >= C.code.list.length ? 386 : 386}">${st.ip >= C.code.list.length ? '✓ done' : `next: ${esc(C.code.list[st.ip].asm)}`}</text>`;
            paint(api, s + '</svg>'); api.refresh();
          };
          const o = api.overlay(`<button class="sbtn pri" id="s">Step ▸</button><button class="sbtn" id="r">Restart</button><span class="slider">y <input type="range" min="0" max="20" value="${st.yv}" id="y"><b id="yv">${st.yv}</b></span>`, 'bottom');
          o.querySelector('#s').onclick = () => { const C = C0(); if (C.err) return; if (st.ip >= C.code.list.length) st.ip = 0; else st.ip++; draw(); if (st.ip === C.code.list.length) { const { s } = run(C); api.toast(C.ast.t === 'assign' ? `${C.ast.n} = ${s.mem[C.ast.n]}` : `result in eax: ${s.eax}`); } };
          o.querySelector('#r').onclick = () => { st.ip = 0; draw(); };
          o.querySelector('#y').oninput = e => { st.yv = +e.target.value; o.querySelector('#yv').textContent = st.yv; draw(); };
          draw();
        },
        code: st => { const C = compileAll(st.src, false); if (C.err) return { title: 'x86-64', lines: ['<span class="c">// fix the expression in an earlier step</span>'] };
          return Object.assign({ title: `${esc(st.src)}  →  x86-64` }, asmLines(C, st.ip ? [st.ip - 1] : [])); },
        panel: st => { const C = compileAll(st.src, false); if (C.err) return { title: 'Program', rows: [{ k: 'Error', v: esc(C.err), hl: true }] };
          return { title: 'Program', rows: [{ k: 'Instructions', v: C.code.list.length }, { k: 'Bytes', v: C.code.size }, { k: 'Executed', v: `${st.ip} / ${C.code.list.length}`, hl: true }],
            foot: 'The <code>push</code>/<code>pop</code> pair parks <code>3 * y</code> on the stack while <code>eax</code> computes the other side. An optimising compiler would spot that <code>+</code> can be swapped and skip it.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Optimising: constant folding', tag: 'Play',
        body: `<p>Compilers don't just translate, they <b>optimise</b>. The simplest trick is <b>constant folding</b>: anything computable at compile time, like <code>60 * 60</code>, is computed once by the compiler instead of every time the program runs.</p>
               <p>Toggle folding and compare the tree and the bytes.</p>`,
        note: ['How far it goes', 'Modern optimisers do hundreds of such passes: remove dead code, keep values in registers, unroll loops, inline functions. <code>gcc -O2</code> switches most of them on.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const A = compileAll(st.fsrc, false), B = compileAll(st.fsrc, true);
            let s = `<svg class="scene cc-flat" viewBox="0 0 640 400">`;
            if (A.err) { paint(api, s + `<text x="320" y="200" text-anchor="middle" style="fill:var(--bad);font-weight:700">Syntax error: ${esc(A.err)}</text></svg>`); api.refresh(); return; }
            s += treeSVG(st.fold ? B.ast : A.ast, [20, 40, 600, 220], {});
            [[A, 'no folding', 290], [B, 'with folding', 340]].forEach(([C, n, y]) => {
              const bytes = C.code.list.flatMap(i => i.bytes), w = Math.min(22, 470 / bytes.length);
              s += `<text class="sm" x="20" y="${y + 18}">${n}</text>`;
              bytes.forEach((b, k) => s += `<rect class="byte ${C === (st.fold ? B : A) ? 'on' : ''}" x="${120 + k * w}" y="${y}" width="${w - 2}" height="26" rx="3"/>`);
              s += `<text class="mono" x="${126 + bytes.length * w}" y="${y + 18}">${bytes.length} bytes</text>`;
            });
            paint(api, s + '</svg>'); api.refresh();
          };
          const inp = inputBar(api, st, 'fsrc', 280);
          inp.oninput = () => { st.fsrc = inp.value; draw(); };
          const ov = api.stage.parentElement.querySelector('#overlay'), b = document.createElement('button');
          b.className = 'sbtn pri'; const lab = () => b.textContent = st.fold ? 'Folding: ON' : 'Folding: OFF'; lab();
          b.onclick = () => { st.fold = !st.fold; lab(); draw(); if (st.fold) api.toast('Computed at compile time, for free at run time'); };
          ov.appendChild(b);
          draw();
        },
        code: st => { const C = compileAll(st.fsrc, st.fold); if (C.err) return { title: 'x86-64', lines: ['<span class="c">// ' + esc(C.err) + '</span>'] };
          return Object.assign({ title: st.fold ? 'Folded code' : 'Unoptimised code' }, asmLines(C, C.code.list.map((i, k) => findNode(C.ast, i.node) && findNode(C.ast, i.node).folded ? k : -1).filter(k => k >= 0))); },
        panel: st => { const A = compileAll(st.fsrc, false), B = compileAll(st.fsrc, true); if (A.err) return { title: 'Size', rows: [{ k: 'Error', v: esc(A.err), hl: true }] };
          return { title: 'Code size', rows: [{ k: 'No folding', v: A.code.list.length + ' instr · ' + A.code.size + ' B', hl: !st.fold }, { k: 'With folding', v: B.code.list.length + ' instr · ' + B.code.size + ' B', hl: st.fold }, { k: 'Saved', v: (A.code.size - B.code.size) + ' bytes' }],
            foot: 'Try <code>x = 2 + 3 * y</code>: nothing folds, because <code>y</code> is only known when the program runs.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Interpreter, compiler or JIT?', tag: 'Big idea',
        body: `<p>An <b>interpreter</b> reads your code and acts on it line by line, every time (classic Python). A <b>compiler</b> translates everything to machine code first (C, Rust). A <b>JIT</b> starts interpreting, spots the <b>hot</b> code that runs a lot, and compiles just that while running (Java, JavaScript).</p>
               <p>Race them. Change how many times the loop runs.</p>`,
        note: ['Fair play', 'A compiled program is usually translated once, on the developer\'s machine. Users never wait for it, which is why the compile cost matters less in practice.'],
        scene(api) {
          const st = api.st, t = timers(api);
          const draw = () => {
            const N = NS[st.nI], phs = RUNNERS.map(r => r[2](N)), tots = phs.map(total), T = Math.max(...tots), W = 640;
            let s = `<svg class="scene cc-flat" viewBox="0 0 ${W} 400">`;
            RUNNERS.forEach((r, i) => {
              const y = 40 + i * 110, [it, ph] = progressAt(phs[i], st.raceT * T), f = it / N, fin = st.raceT * T >= tots[i];
              s += `<text x="20" y="${y}" style="font-weight:800">${r[0]}</text><text class="sm" x="20" y="${y + 18}">${r[1]}</text>`;
              s += `<rect class="track" x="20" y="${y + 30}" width="560" height="30" rx="8"/><rect class="fill ${ph}" x="20" y="${y + 30}" width="${Math.max(0, 560 * f)}" height="30" rx="8"/>`;
              s += `<text class="mono" x="${W - 20}" y="${y + 50}" text-anchor="end">${fin ? (tots[i] === Math.min(...tots) ? '🏆' : '✓') : ''}</text>`;
              s += `<text class="sm" x="20" y="${y + 80}">${fin ? 'finished at ' + tots[i].toLocaleString('en-US') + ' units' : st.raceT ? { interp: 'interpreting…', compile: 'compiling…', native: 'running machine code…' }[ph] + ' ' + Math.floor(it).toLocaleString('en-US') + ' loops' : 'ready'}</text>`;
            });
            paint(api, s + '</svg>'); api.refresh();
          };
          const race = () => { t.clear(); st.raceT = 0; const iv = t.every(40, () => { st.raceT = Math.min(1, st.raceT + 0.01); draw(); if (st.raceT >= 1) { clearInterval(iv); const N = NS[st.nI], tots = RUNNERS.map(r => total(r[2](N))); api.toast(`Winner at ${N.toLocaleString('en-US')} loops: ${RUNNERS[tots.indexOf(Math.min(...tots))][0]}`); } }); };
          const o = api.overlay(`<button class="sbtn pri" id="go">▶ Race</button><span class="slider">loop runs <input type="range" min="0" max="5" value="${st.nI}" id="n"><b id="nv">${NS[st.nI].toLocaleString('en-US')}</b></span>`, 'bottom');
          o.querySelector('#go').onclick = race;
          o.querySelector('#n').oninput = e => { st.nI = +e.target.value; o.querySelector('#nv').textContent = NS[st.nI].toLocaleString('en-US'); st.raceT = 0; t.clear(); draw(); };
          draw();
        },
        code: () => ({ title: 'The program being raced', lines: ['total = <span class="n">0</span>', '<span class="k">for</span> i <span class="k">in</span> range(N):      <span class="c"># the hot loop</span>', '    total = total + i * <span class="n">2</span>', '<span class="k">print</span>(total)'], hl: [1, 2] }),
        panel: st => { const N = NS[st.nI];
          return { title: `Cost at ${N.toLocaleString('en-US')} loops`, rows: RUNNERS.map(r => { const tt = total(r[2](N)); return { k: r[0], v: tt.toLocaleString('en-US'), hl: tt === Math.min(...RUNNERS.map(q => total(q[2](N)))) }; }),
            foot: 'Illustrative units: interpreting a step costs 50, running compiled code costs about 1. Few runs: the interpreter wins (no translating). Many runs: compiled code wins.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Linking and libraries', tag: 'Deep dive',
        body: `<p>Your code calls <code>printf</code>, but you didn't write <code>printf</code>: it lives in the C <b>library</b>. The compiler leaves a <b>blank address</b> in the call. The <b>linker</b> fills it in.</p>
               <p><b>Static</b> linking copies the library code into your program. <b>Dynamic</b> linking leaves it in a shared file that many programs use at once. Link both ways.</p>`,
        note: ['DLL hell', 'Shared libraries save space and get security fixes in one place. But if an update changes a library, programs built against the old one can break. Windows users once called this "DLL hell".'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(32);
            let s = Iso.box(-.4, -.4, -.4, 12.4, 7.6, .4, { cls: 'board' });
            if (!st.link) {
              s += Iso.box(.6, 1, 0, 3, 2.4, 1.3, { cls: '', extra: Iso.textL(2.1, 3.4, .65, 'main.o', '', 12) });
              s += Iso.box(7, 1, 0, 3.6, 2.4, 1.3, { cls: 'plain', extra: Iso.textL(8.8, 3.4, .65, 'libc', '', 12) });
              s += Iso.pill(2.1, 2.2, 1.3, 'call printf → ????', 'on blink', 52);
              s += Iso.pill(8.8, 2.2, 1.3, 'printf lives here', 'soft', 40);
            } else if (st.stat) {
              s += Iso.box(1.5, 1, 0, 6.5, 2.6, 1.5, { cls: 'on pop', extra: Iso.textL(4.75, 3.6, .75, 'app = main + printf + …', '', 11) });
              s += Iso.pill(4.75, 2.3, 1.5, 'one big file, no outside needs', 'acc', 50);
            } else {
              const apps = [['app', 0], ['bash', 1], ['firefox', 2]];
              apps.forEach(([n, k]) => { const y = .3 + k * 2.4; s += Iso.line([[2.6, y + .8, .02], [7.5, 3.5, .02]], 'wire live'); });
              apps.forEach(([n, k]) => { const y = .3 + k * 2.4; s += Iso.box(.6, y, 0, 2.6, 1.5, k ? .8 : 1, { cls: k ? 'plain' : 'on pop', extra: Iso.textL(1.9, y + 1.5, k ? .4 : .5, n, '', 11) }); });
              s += Iso.box(7.2, 2.2, 0, 4.2, 2.6, 1.1, { cls: '', extra: Iso.textL(9.3, 4.8, .55, 'libc.so.6', '', 12) });
              s += Iso.pill(9.3, 3.5, 1.1, 'loaded once, shared by all', 'acc', 46);
            }
            paint(api, Iso.svg(s, 30)); api.refresh();
          };
          const o = api.overlay(`<button class="sbtn pri" id="s">🔗 Link statically</button><button class="sbtn pri" id="d">🔗 Link dynamically</button><button class="sbtn" id="r">Unlink</button>`, 'bottom');
          o.querySelector('#s').onclick = () => { st.link = 1; st.stat = true; draw(); api.toast('printf copied in: about 800 KB'); };
          o.querySelector('#d').onclick = () => { st.link = 1; st.stat = false; draw(); api.toast('Tiny program; printf found at load time'); };
          o.querySelector('#r').onclick = () => { st.link = 0; draw(); };
          draw();
        },
        code: st => ({ title: !st.link ? '$ objdump -dr main.o' : st.stat ? 'Static: everything inside' : 'Dynamic: resolved at load time', lines: !st.link
          ? ['<span class="k">$</span> gcc -c main.c         <span class="c"># compile only</span>', '<span class="k">$</span> objdump -dr main.o', '  e8 <span class="n">00 00 00 00</span>    call ????', '      <span class="c">R_X86_64_PLT32  printf-0x4</span>', '<span class="c">// a note to the linker: fill in printf</span>']
          : st.stat ? ['<span class="k">$</span> gcc -static main.o -o app', '<span class="k">$</span> ls -lh app', '  <span class="n">~800K</span>  app', '<span class="k">$</span> ldd app', '  not a dynamic executable']
          : ['<span class="k">$</span> gcc main.o -o app', '<span class="k">$</span> ls -lh app', '  <span class="n">~16K</span>  app', '<span class="k">$</span> ldd app', '  libc.so.6 => /usr/lib/libc.so.6'], hl: !st.link ? [2, 3] : [2] }),
        panel: st => ({ title: 'Hello world, x86-64 Linux', rows: [{ k: 'Static', sub: 'glibc copied in', v: '~800 KB', hl: st.link && st.stat }, { k: 'Dynamic', sub: 'uses libc.so.6', v: '~16 KB', hl: st.link && !st.stat }],
          foot: 'Sizes vary by compiler and libc version. On Windows the shared files are <b>.dll</b>, on macOS <b>.dylib</b>, on Linux <b>.so</b>.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Text in, bytes out, in a few clear stages. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What does the lexer produce?', o: ['Machine code', 'A list of tokens', 'A parse tree', 'An executable'], a: 1, why: 'It groups characters into names, numbers and operators.' },
          { q: 'In the tree for <code>2 + 3 * y</code>, which operator is at the top?', o: ['*', '+', 'Both, side by side', 'Neither'], a: 1, why: '* binds tighter, so 3 * y is a subtree under +.' },
          { q: 'Constant folding turns <code>60 * 60 * h</code> into…', o: ['3600 * h', '60 * 60h', 'h', 'An error'], a: 0, why: '60 * 60 is computed at compile time.' },
        ],
        scene(api) {
          const P = parse(lex('x = 2 + 3 * y'));
          paint(api, `<svg class="scene cc-flat" viewBox="0 0 640 400">${treeSVG(P.ast, [20, 40, 600, 320], {})}</svg>`);
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Lexer', sub: 'text → tokens', v: 'words' }, { k: 'Parser', sub: 'tokens → tree', v: 'grammar' }, { k: 'Code gen', sub: 'tree → instructions', v: 'x86-64' }, { k: 'Optimiser', sub: 'do less at run time', v: '-O2' }, { k: 'Linker', sub: 'fill in library calls', v: 'ld' }],
          foot: 'That wraps up the Software unit. Next up: <b>networking</b>, how computers talk to each other.' }),
      },
    ],
  }));
})();
