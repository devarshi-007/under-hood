(() => {
  // ---- shared helpers for the `lang` course (agent C), guarded so every file can carry a copy ----
  const L = (window.LNK = window.LNK || {});
  if (!L.z) {
    const css = document.createElement('style');
    css.textContent = `svg .lkz-t{fill:var(--ink);font:600 12px var(--sans)} svg .lkz-b{fill:var(--ink);font:800 14px var(--sans)} svg .lkz-h{fill:var(--ink);font:800 30px var(--mono)}
      svg .lkz-s{fill:var(--ink2);font:600 11px var(--mono)} svg .lkz-m{fill:var(--ink);font:700 12px var(--mono)} svg .lkz-w{fill:#fff;font:800 12px var(--mono)} svg .lkz-wd{fill:var(--ink);font:800 12px var(--mono)}
      svg .lkz-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .lkz-card.act{stroke:var(--accent);stroke-width:2.5} svg .lkz-card.bad{stroke:var(--bad);stroke-width:3;fill:color-mix(in srgb,var(--bad) 12%,var(--panel))}
      svg .lkz-row{fill:var(--accent-soft)} svg .lkz-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.5} svg .lkz-ln{stroke:var(--ink3);stroke-width:2;fill:none}
      svg .lkz-ar{stroke:var(--on);stroke-width:3;fill:none;stroke-dasharray:7 5;animation:flow .5s linear infinite} svg [data-id]{cursor:pointer}
      svg .lkz-pulse{animation:lkzpulse .5s} @keyframes lkzpulse{from{transform:scale(1.25)}}
      .lkz-wrap{position:absolute;inset:0;overflow:auto;padding:58px 16px 64px;display:flex;flex-direction:column;gap:10px}
      .lkz-wrap>*{flex:none} .lkz-wrap a{color:var(--accent);font-weight:600} .lkz-wrap.t2{padding-top:104px} .lkz-wrap.b2{padding-bottom:116px}
      .lkz-ta{flex:none;width:100%;font:600 13.5px/1.6 var(--mono);background:var(--code-bg);color:var(--code-ink);border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;resize:none;outline:none;white-space:pre;overflow:auto;tab-size:2}
      .lkz-ta:focus{border-color:var(--accent)}
      .lkz-out{font:600 13px/1.55 var(--mono);background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 12px;white-space:pre-wrap;overflow:auto}
      .lkz-out .e{color:var(--bad)} .lkz-out .g{color:var(--accent)} .lkz-out .d{color:var(--ink2)}
      .lkz-cols{display:flex;gap:12px;min-height:0} .lkz-cols>*{flex:1;min-width:0}
      .lkz-lab{font:700 10.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2);margin:0 0 4px}
      .lkz-seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--panel)} .lkz-seg button{border:0;background:none;padding:7px 12px;font-weight:700;font-size:13px;cursor:pointer} .lkz-seg button.on{background:var(--accent);color:#fff}
      .lkz-tbl{border-collapse:collapse;width:100%;font-size:13px} .lkz-tbl td,.lkz-tbl th{border:1px solid var(--line);padding:5px 8px;text-align:left;vertical-align:top} .lkz-tbl th{background:var(--panel2);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink2)}
      .lkz-chip{display:inline-block;border:1px solid var(--line);background:var(--panel);border-radius:8px;padding:2px 8px;font:700 12px var(--mono);margin:2px}`;
    document.head.appendChild(css);
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="lkz-a0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--ink3)"/></marker>
      <marker id="lkz-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--bad)"/></marker>
      <marker id="lkz-a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--accent)"/></marker>
      <marker id="lkz-a3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
    const sp = c => s => `<span class="${c}">${s}</span>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // generic node/edge graph. nodes {id,x,y,box?}, edges {id,a,b,c?}; fn* return style objects
    function graph(nodes, edges, o) {
      const by = {}; nodes.forEach(n => by[n.id] = n);
      let s = '';
      edges.forEach(e => {
        const a = by[e.a], b = by[e.b], st = o.edge ? o.edge(e) : {};
        const ra = a.box ? 22 : 22, rb = b.box ? 22 : 24;
        let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const x1 = a.x + dx * ra, y1 = a.y + dy * ra, x2 = b.x - dx * (rb + 4), y2 = b.y - dy * (rb + 4);
        const cv = (e.c || 0) * 34, mx = (x1 + x2) / 2 - dy * cv, my = (y1 + y2) / 2 + dx * cv;
        const p = `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        s += `<g ${e.id != null && o.clickEdges ? `data-id="${e.id}"` : ''} opacity="${st.op ?? 1}"><path d="${p}" fill="none" stroke="${st.stroke || 'var(--ink3)'}" stroke-width="${st.w || 2.4}" ${st.dash ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#lkz-a${st.m || 0})"/>${o.clickEdges ? `<path d="${p}" fill="none" stroke="transparent" stroke-width="18"/>` : ''}</g>`;
      });
      nodes.forEach(n => {
        const st = o.node(n);
        s += `<g ${o.clickNodes ? `data-id="${n.id}"` : ''} opacity="${st.op ?? 1}">${n.box
          ? `<rect x="${n.x - 22}" y="${n.y - 14}" width="44" height="28" rx="7" fill="${st.fill || 'var(--panel)'}" stroke="${st.stroke || 'var(--ink2)'}" stroke-width="2"/>`
          : `<circle cx="${n.x}" cy="${n.y}" r="22" fill="${st.fill || 'var(--panel)'}" stroke="${st.stroke || 'var(--ink2)'}" stroke-width="${st.sw || 2.5}" ${st.dash ? 'stroke-dasharray="5 3"' : ''}/>`}
          <text x="${n.x}" y="${n.y + 4.5}" text-anchor="middle" class="${st.tc || 'lkz-m'}">${n.label ?? n.id}</text>
          ${st.top != null ? `<text x="${n.x + 24}" y="${n.y - 18}" class="lkz-s" style="fill:${st.topc || 'var(--on)'};font-size:12px;font-weight:800">${st.top}</text>` : ''}
          ${st.sub != null ? `<text x="${n.x}" y="${n.y + 40}" text-anchor="middle" class="lkz-s">${st.sub}</text>` : ''}</g>`;
      });
      return s;
    }
    L.z = { SVG, K: sp('k'), N: sp('n'), C: sp('c'), S: sp('s'), esc, graph, rnd: n => Math.floor(Math.random() * n),
      onId: (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, e); }) };
  }
  const { SVG, K, N, C, S, esc, graph, rnd, onId } = L.z;
  const css2 = document.createElement('style');
  css2.textContent = `.lkz-sl{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 12px;font:700 13px var(--mono)}`;
  document.head.appendChild(css2);
  const BAD = 'var(--bad)', ACC = 'var(--accent)', ON = 'var(--on)', BLUE = '#4f86e8';

  // ---------- 1. memory bugs in C (a tiny op-by-op memory model) ----------
  const SC = {
    uaf: { name: 'Use after free', lines: ['int *p = malloc(sizeof(int));', '*p = 1;', 'free(p);', 'printf("%d\\n", *p);'], blocks: { B1: ['heap', 'int'] }, vars: ['p'],
      ops: [{ t: 'alloc', v: 'p', b: 'B1' }, { t: 'use', v: 'p' }, { t: 'free', v: 'p' }, { t: 'use', v: 'p' }],
      real: 'gcc -Wall: warning: pointer ‘p’ used after ‘free’ [-Wuse-after-free=]. At run time with -fsanitize=address: ERROR: AddressSanitizer: heap-use-after-free.' },
    dbl: { name: 'Double free', lines: ['int *p = malloc(sizeof(int));', 'int *q = p;          // alias', 'free(p);', 'free(q);              // same block again'], blocks: { B1: ['heap', 'int'] }, vars: ['p', 'q'],
      ops: [{ t: 'alloc', v: 'p', b: 'B1' }, { t: 'alias', v: 'q', f: 'p' }, { t: 'free', v: 'p' }, { t: 'free', v: 'q' }],
      real: 'gcc -Wall: warning: pointer ‘p’ used after ‘free’ (the same -Wuse-after-free check also flags free(p) twice). glibc usually aborts a double free at run time with a message containing “double free detected”.' },
    dang: { name: 'Dangling stack pointer', lines: ['int *make(void) {', '  int x = 42;', '  return &x;        // x dies at the }', '}', 'int *q = make();', 'int y = *q;         // x is gone'], blocks: { S1: ['stack', 'x = 42'] }, vars: ['q'],
      ops: [{ t: 'none' }, { t: 'frame', b: 'S1' }, { t: 'ret', v: 'q', b: 'S1' }, { t: 'none' }, { t: 'none' }, { t: 'use', v: 'q' }],
      real: 'gcc -Wall: warning: function returns address of local variable [-Wreturn-local-addr]. The program still compiles.' },
    race: { name: 'Data race', lines: ['long *p = malloc(sizeof *p);', 'pthread_create(&a, 0, work, p);   // thread 1 gets p', 'pthread_create(&b, 0, work, p);   // thread 2 gets p', '// thread 1:  *p += 1;   (no lock)', '// thread 2:  *p += 1;   (no lock)'], blocks: { B1: ['heap', 'long = 0'] }, vars: ['p', 't1', 't2'],
      ops: [{ t: 'alloc', v: 'p', b: 'B1' }, { t: 'alias', v: 't1', f: 'p' }, { t: 'alias', v: 't2', f: 'p' }, { t: 'wr', th: 1, v: 't1' }, { t: 'wr', th: 2, v: 't2' }],
      real: 'No compiler warning at all. gcc -fsanitize=thread (ThreadSanitizer) reports “WARNING: ThreadSanitizer: data race” at run time, when it happens to be observed.' },
  };
  const mem0 = k => ({ k, i: -1, ptr: {}, blk: {}, bad: null, msg: 'Press Next line to run the program one line at a time.', w: {} });
  function memStep(m) {
    const sc = SC[m.k]; if (m.i >= sc.ops.length - 1 || m.bad) return;
    const op = sc.ops[++m.i], B = (v) => m.blk[m.ptr[v]];
    if (op.t === 'alloc') { m.blk[op.b] = { st: 'live' }; m.ptr[op.v] = op.b; m.msg = `malloc returns a fresh block; ${op.v} points at it.`; }
    else if (op.t === 'alias') { m.ptr[op.v] = m.ptr[op.f]; m.msg = `${op.v} is a second pointer to the same block.`; }
    else if (op.t === 'frame') { m.blk[op.b] = { st: 'live' }; m.msg = 'make() runs: x lives in its stack frame.'; }
    else if (op.t === 'ret') { m.ptr[op.v] = op.b; m.blk[op.b].st = 'popped'; m.msg = 'make() returns: its frame is popped, but q still holds the address of x.'; }
    else if (op.t === 'use') { const b = B(op.v); if (b.st !== 'live') { m.bad = b.st === 'freed' ? 'USE AFTER FREE: the block was already returned to the allocator (undefined behaviour)' : 'DANGLING POINTER: the stack frame holding x is gone (undefined behaviour)'; } else m.msg = 'Access is fine: the block is live.'; }
    else if (op.t === 'free') { const b = B(op.v); if (b.st === 'freed') m.bad = 'DOUBLE FREE: this block was already freed (undefined behaviour, can corrupt the allocator)'; else { b.st = 'freed'; m.msg = `free(${op.v}): the block goes back to the allocator. ${op.v} still holds its address!`; } }
    else if (op.t === 'wr') { m.w[op.th] = 1; if (m.w[1] && m.w[2]) m.bad = 'DATA RACE: two threads write the same memory with no synchronisation (undefined behaviour in C11)'; else m.msg = `thread ${op.th} writes to the block. So far so good...`; }
    else m.msg = 'Not a memory operation.';
  }
  function memSVG(m) {
    const sc = SC[m.k], bl = Object.keys(sc.blocks);
    let s = `<text class="lkz-s" x="30" y="24">POINTERS (variables)</text><text class="lkz-s" x="440" y="24">MEMORY</text>`;
    sc.vars.forEach((v, i) => {
      const y = 60 + i * 70, b = m.ptr[v];
      s += `<rect x="30" y="${y}" width="110" height="38" rx="9" fill="var(--panel)" stroke="var(--ink2)" stroke-width="2"/><text class="lkz-m" x="85" y="${y + 24}" text-anchor="middle">${v === 't1' ? 'thread 1: p' : v === 't2' ? 'thread 2: p' : v}</text>`;
      if (b) { const j = bl.indexOf(b), by = 70 + j * 100, st = m.blk[b].st; s += `<path d="M140 ${y + 19} C 280 ${y + 19}, 300 ${by + 40}, 430 ${by + 40}" fill="none" stroke="${st === 'live' ? ACC : BAD}" stroke-width="3" stroke-dasharray="${st === 'live' ? '' : '7 5'}" marker-end="url(#lkz-a${st === 'live' ? 2 : 1})"/>`; }
    });
    bl.forEach((b, j) => {
      const y = 70 + j * 100, [zone, lab] = sc.blocks[b], bk = m.blk[b], st = bk ? bk.st : 'none';
      s += `<rect x="435" y="${y}" width="190" height="80" rx="12" fill="${st === 'live' ? 'var(--accent-soft)' : 'var(--panel2)'}" stroke="${st === 'live' ? ACC : st === 'none' ? 'var(--line)' : BAD}" stroke-width="2.5" ${st === 'freed' || st === 'popped' ? 'stroke-dasharray="7 5"' : ''}/>`;
      s += `<text class="lkz-s" x="447" y="${y + 20}">${zone.toUpperCase()}</text><text class="lkz-b" x="530" y="${y + 52}" text-anchor="middle" style="${st === 'live' ? '' : 'opacity:.45'}">${st === 'none' ? '(not yet)' : lab}</text>`;
      if (st === 'freed' || st === 'popped') s += `<text class="lkz-m" x="530" y="${y + 72}" text-anchor="middle" style="fill:var(--bad)">${st === 'freed' ? 'FREED' : 'FRAME POPPED'}</text>`;
    });
    if (m.bad) s += `<rect x="20" y="268" width="640" height="46" rx="10" fill="color-mix(in srgb,var(--bad) 14%,var(--panel))" stroke="${BAD}" stroke-width="2"/><text class="lkz-b" x="340" y="296" text-anchor="middle" style="fill:var(--bad)">${m.bad.split(':')[0]}</text><text class="lkz-t" x="340" y="311" text-anchor="middle">${m.bad.split(':')[1]}</text>`;
    else s += `<text class="lkz-t" x="340" y="296" text-anchor="middle">${m.msg}</text>`;
    return SVG(680, 330, s);
  }

  // ---------- 2. the three rules, by hand ----------
  const NM = ['a', 'b', 'c', 'd', 'e'];
  const ru0 = () => ({ k: 0, loans: [], n: 0, msg: 'One String, one owner: a. Try the buttons.', err: null, rule: 0 });
  function ruAct(r, a) {
    const own = NM[r.k], hasMut = r.loans.some(l => l.m);
    r.err = null; r.rule = 0;
    const fail = (code, text, rule) => { r.err = code; r.msg = text; r.rule = rule; };
    if (a === 'move') { if (r.loans.length) return fail('E0505', `cannot move out of \`${own}\` because it is borrowed`, 3); if (r.k < 4) { r.k++; r.msg = `let ${NM[r.k]} = ${own};  Ownership moved. \`${own}\` is now unusable.`; r.rule = 2; } }
    else if (a === 'ref') { if (hasMut) return fail('E0502', `cannot borrow \`${own}\` as immutable because it is also borrowed as mutable`, 3); r.n++; r.loans.push({ m: 0, n: r.n }); r.msg = `let r${r.n} = &${own};  Many shared borrows are fine.`; r.rule = 3; }
    else if (a === 'mut') { if (hasMut) return fail('E0499', `cannot borrow \`${own}\` as mutable more than once at a time`, 3); if (r.loans.length) return fail('E0502', `cannot borrow \`${own}\` as mutable because it is also borrowed as immutable`, 3); r.n++; r.loans.push({ m: 1, n: r.n }); r.msg = `let m${r.n} = &mut ${own};  Exactly one mutable borrow, and nothing else.`; r.rule = 3; }
    else if (a === 'read') { if (hasMut) return fail('E0502', `cannot borrow \`${own}\` as immutable because it is also borrowed as mutable`, 3); r.msg = `println!("{}", ${own});  Fine: the owner can read.`; r.rule = 1; }
    else if (a === 'old') { if (r.k === 0) { r.msg = 'println!("{}", a);  Fine: a is still the owner.'; r.rule = 1; } else fail('E0382', `borrow of moved value: \`a\``, 2); }
    else if (a === 'end') { r.loans = []; r.msg = 'The last use of every reference has passed, so the borrows end (non-lexical lifetimes).'; }
  }
  function ruSVG(r) {
    let s = '';
    [['1', 'Each value has exactly one owner'], ['2', 'Moving transfers ownership; the old name is dead'], ['3', 'Many &T  XOR  one &mut T']].forEach(([n, t], i) => { s += `<rect x="16" y="${12 + i * 28}" width="320" height="24" rx="7" fill="${r.rule == n ? (r.err ? 'color-mix(in srgb,var(--bad) 20%,var(--panel))' : 'var(--accent-soft)') : 'var(--panel)'}" stroke="${r.rule == n ? (r.err ? BAD : ACC) : 'var(--line)'}" stroke-width="1.5"/><text class="lkz-t" x="26" y="${28 + i * 28}"><tspan style="font-weight:800">Rule ${n}:</tspan> ${t}</text>`; });
    for (let i = 0; i <= r.k; i++) { const y = 125 + i * 34, cur = i === r.k; s += `<rect x="30" y="${y}" width="76" height="28" rx="7" fill="${cur ? 'var(--accent-soft)' : 'var(--panel2)'}" stroke="${cur ? ACC : 'var(--ink3)'}" stroke-width="2" ${cur ? '' : 'stroke-dasharray="4 3"'}/><text class="lkz-m" x="68" y="${y + 19}" text-anchor="middle" style="${cur ? '' : 'opacity:.4;text-decoration:line-through'}">${NM[i]}</text>`; if (!cur) s += `<text class="lkz-s" x="114" y="${y + 18}">moved</text>`; }
    const oy = 125 + r.k * 34 + 14;
    s += `<rect x="300" y="150" width="150" height="90" rx="14" fill="var(--accent-soft)" stroke="${ACC}" stroke-width="3"/><text class="lkz-s" x="312" y="170">HEAP</text><text class="lkz-b" x="375" y="208" text-anchor="middle">String "hi"</text>`;
    s += `<path d="M106 ${oy} C 190 ${oy}, 220 195, 296 195" fill="none" stroke="${ACC}" stroke-width="3.5" marker-end="url(#lkz-a2)"/><text class="lkz-s" x="180" y="${(oy + 195) / 2 - 8}" style="fill:var(--accent)">owner</text>`;
    r.loans.forEach((l, j) => { const y = 120 + j * 36; s += `<rect x="520" y="${y}" width="70" height="28" rx="7" fill="var(--panel)" stroke="${l.m ? ON : BLUE}" stroke-width="2.5"/><text class="lkz-m" x="555" y="${y + 19}" text-anchor="middle">${l.m ? 'm' : 'r'}${l.n}</text><path d="M520 ${y + 14} C 490 ${y + 14}, 480 195, 454 195" fill="none" stroke="${l.m ? ON : BLUE}" stroke-width="2.5" marker-end="url(#lkz-a${l.m ? 3 : 0})"/><text class="lkz-s" x="598" y="${y + 18}">${l.m ? '&mut' : '&'}</text>`; });
    s += r.err ? `<text class="lkz-b" x="340" y="296" text-anchor="middle" style="fill:var(--bad)">error[${r.err}]</text><text class="lkz-t" x="340" y="314" text-anchor="middle">${r.msg}</text>` : `<text class="lkz-t" x="340" y="304" text-anchor="middle">${r.msg}</text>`;
    return SVG(680, 330, s);
  }

  // ---------- 3/4. the mini borrow checker ----------
  const MUTM = ['push', 'push_str', 'clear', 'insert', 'pop', 'sort'];
  function splitArgs(a) { const out = []; let d = 0, q = 0, cur = ''; for (const ch of a) { if (ch === '"') q ^= 1; if (!q && '([{'.includes(ch)) d++; if (!q && ')]}'.includes(ch)) d--; if (ch === ',' && !d && !q) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; }
  function pe(t) {
    t = t.trim(); let m;
    if (/^-?\d+$/.test(t)) return { k: 'int', ty: 'i32' };
    if (/^"[^"]*"$/.test(t)) return { k: 'str', ty: '&str' };
    if (/^String::from\(.*\)$/.test(t) || /^"[^"]*"\.to_string\(\)$/.test(t)) return { k: 'owned', ty: 'String' };
    if (/^Vec::new\(\)$/.test(t) || /^vec!\[.*\]$/.test(t)) return { k: 'owned', ty: 'Vec<i32>' };
    if (/^Box::new\(.*\)$/.test(t)) return { k: 'owned', ty: 'Box<i32>' };
    if ((m = t.match(/^&mut\s+(\w+)$/))) return { k: 'bmut', v: m[1] };
    if ((m = t.match(/^&(\w+)$/))) return { k: 'bref', v: m[1] };
    if ((m = t.match(/^(\w+)\.clone\(\)$/))) return { k: 'clone', v: m[1] };
    if ((m = t.match(/^\*(\w+)$/))) return { k: 'deref', v: m[1] };
    if ((m = t.match(/^(\w+)$/))) return { k: 'var', v: m[1] };
    if ((m = t.match(/^(\w+|\d+)\s*[-+*]\s*(\w+|\d+)$/))) return { k: 'arith', vs: [m[1], m[2]].filter(x => /^[a-z_]\w*$/.test(x)) };
    return { k: 'bad' };
  }
  function parseStmt(s) {
    const t = s.text; let m;
    if (t === '}') s.k = 'close';
    else if (t === '{' || /^fn\s.*\{$/.test(t)) s.k = 'open';
    else if ((m = t.match(/^let\s+(mut\s+)?(\w+)\s*(?::\s*[^=]+?)?\s*(?:=\s*(.+))?$/))) { s.k = 'let'; s.mut = !!m[1]; s.name = m[2]; s.rhs = m[3] != null ? pe(m[3]) : null; s.rhsText = m[3]; }
    else if ((m = t.match(/^(\*?)(\w+)\s*=\s*([^=].*)$/))) { s.k = 'assign'; s.star = !!m[1]; s.name = m[2]; s.rhs = pe(m[3]); s.rhsText = m[3]; }
    else if ((m = t.match(/^println!\((.*)\)$/))) { s.k = 'print'; const a = splitArgs(m[1]).slice(1); s.args = a.map(x => x.replace(/^[*&]+/, '')).filter(x => /^[a-z_]\w*$/.test(x)); }
    else if ((m = t.match(/^(\w+)\.(\w+)\((.*)\)$/))) { s.k = 'method'; s.name = m[1]; s.meth = m[2]; s.args = splitArgs(m[3]).filter(x => /^[a-z_]\w*$/.test(x)); }
    else if ((m = t.match(/^(\w+)\((.*)\)$/))) { s.k = 'call'; s.fn = m[1]; s.args = splitArgs(m[2]).map(x => pe(x)); }
    else s.k = 'bad';
  }
  function refsOf(s) {
    const e = x => !x ? [] : x.v ? [x.v] : x.vs || [];
    if (s.k === 'let') return e(s.rhs); if (s.k === 'assign') return [...(s.star ? [s.name] : []), ...e(s.rhs)];
    if (s.k === 'print') return s.args; if (s.k === 'method') return [s.name, ...s.args]; if (s.k === 'call') return s.args.flatMap(e); return [];
  }
  function analyze(src, nll) {
    const raw = src.split('\n'), S = [], errs = [];
    raw.forEach((r, li) => { const t = r.trim(); if (t && !t.startsWith('//')) { const s = { li, text: t.replace(/;$/, ''), raw: r }; parseStmt(s); S.push(s); } });
    const n = S.length, last = {}, bend = [], bstack = [], blockOf = [];
    S.forEach((s, i) => { refsOf(s).forEach(v => last[v] = i); blockOf[i] = bstack.length ? bstack[bstack.length - 1] : -1; if (s.k === 'open') bstack.push(i); if (s.k === 'close') { const o = bstack.pop(); bend[o] = i; blockOf[i] = o; } });
    const vars = {}, all = {}, loans = [], scopes = [[]], badLoans = new Set();
    const endOf = i => { const b = blockOf[i]; return b >= 0 && bend[b] != null ? bend[b] : n; };
    const colOf = (s, tok, from) => { const re = new RegExp(/^\w+$/.test(tok) ? '\\b' + tok + '\\b' : tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); const sub = s.raw.slice(from || 0); const m = sub.match(re); return (from || 0) + (m ? m.index : 0); };
    const lab = (i, tok, text, p, from) => { const s = S[i]; return { li: s.li, col: colOf(s, tok, from), len: tok.length, text, p }; };
    const live = (l, i) => l.idx < i && (nll ? l.holders.some(h => (last[h] ?? -1) > i) : l.holders.some(h => (all[h] ? all[h].end : n) > i));
    const laterUse = l => Math.max(...l.holders.map(h => last[h] ?? -1));
    const later = (l, i) => { const j = laterUse(l); const h = l.holders.find(h => (last[h] ?? -1) === j) || l.holders[0]; return j > i ? lab(j, h, l.mut ? 'mutable borrow later used here' : 'immutable borrow later used here', false) : null; };
    const err = (code, title, labels) => { if (errs.length < 4 && !errs.some(e => e.code === code && e.labels[0].li === labels[0].li)) errs.push({ code, title, labels: labels.filter(Boolean) }); };
    const get = (name, i, how) => {
      const v = vars[name]; if (!v) { if (all[name]) err('E0425', `cannot find value \`${name}\` in this scope`, [lab(i, name, 'not found in this scope', true), lab(all[name].decl, name, `\`${name}\` was declared in an inner scope`, false)]); else err('E0425', `cannot find value \`${name}\` in this scope`, [lab(i, name, 'not found in this scope', true)]); return null; }
      if (v.kind === 'uninit') { err('E0381', `used binding \`${name}\` isn't initialized`, [lab(i, name, `\`${name}\` used here but it isn't initialized`, true), lab(v.decl, name, 'binding declared here but left uninitialized', false)]); return null; }
      if (v.moved != null) { err('E0382', `${how === 'move' ? 'use' : 'borrow'} of moved value: \`${name}\``, [lab(i, name, how === 'move' ? 'value used here after move' : 'value borrowed here after move', true), lab(v.moved, name, 'value moved here', false), lab(v.decl, name, `move occurs because \`${name}\` has type \`${v.ty}\`, which does not implement the \`Copy\` trait`, false, v.declCol)]); return null; }
      return v;
    };
    const conflict = (name, wantMut, i, site, siteText) => {
      const L = loans.filter(l => l.target === name && live(l, i) && (wantMut || l.mut))[0]; if (!L) return false;
      badLoans.add(L); const lt = later(L, i), first = lab(L.idx, L.site, L.mut ? 'first mutable borrow occurs here' : 'immutable borrow occurs here', false);
      if (wantMut && L.mut) err('E0499', `cannot borrow \`${name}\` as mutable more than once at a time`, [lab(i, site, 'second mutable borrow occurs here', true, siteText), first, lt && { ...lt, text: 'first borrow later used here' }]);
      else if (wantMut) err('E0502', `cannot borrow \`${name}\` as mutable because it is also borrowed as immutable`, [lab(i, site, 'mutable borrow occurs here', true, siteText), { ...first, text: 'immutable borrow occurs here' }, lt]);
      else err('E0502', `cannot borrow \`${name}\` as immutable because it is also borrowed as mutable`, [lab(i, site, 'immutable borrow occurs here', true, siteText), { ...first, text: 'mutable borrow occurs here' }, lt]);
      return true;
    };
    const needMut = (v, name, i, site, from) => { if (v.kind === 'ref') { if (!v.refMut) { err('E0596', `cannot borrow \`*${name}\` as mutable, as it is behind a \`&\` reference`, [lab(i, site, `\`${name}\` is a \`&\` reference, so the data it refers to cannot be borrowed as mutable`, true, from)]); return false; } return true; } if (!v.mut) { err('E0596', `cannot borrow \`${name}\` as mutable, as it is not declared as mutable`, [lab(i, site, 'cannot borrow as mutable', true, from), lab(v.decl, name, `help: consider changing this to be mutable: \`mut ${name}\``, false, v.declCol)]); return false; } return true; };
    const declare = (name, kind, i, o) => { const s = S[i]; const v = { name, kind, decl: i, declCol: colOf(s, name, s.text.startsWith('let') ? 3 : 0), mut: !!o.mut, ty: o.ty, refMut: !!o.refMut, moved: null, end: endOf(i) }; vars[name] = v; all[name] = v; scopes[scopes.length - 1].push(name); return v; };
    const rhsVal = (e, i, into) => {
      const s = S[i]; if (!e) return { kind: 'uninit' };
      if (e.k === 'int') return { kind: 'int', ty: 'i32' }; if (e.k === 'str') return { kind: 'str', ty: '&str' }; if (e.k === 'owned') return { kind: 'owned', ty: e.ty };
      if (e.k === 'arith') { e.vs.forEach(v => { const x = get(v, i, 'copy'); if (x && x.kind === 'int') conflictCopy(v, i); }); return { kind: 'int', ty: 'i32' }; }
      if (e.k === 'deref') { const x = get(e.v, i, 'copy'); return { kind: 'int', ty: 'i32' }; }
      if (e.k === 'clone') { const x = get(e.v, i, 'borrow'); if (x) conflict(e.v, false, i, e.v + '.clone()'); return x ? { kind: x.kind === 'ref' ? 'ref' : x.kind, ty: x.ty, refMut: x.refMut } : { kind: 'int', ty: 'i32' }; }
      if (e.k === 'var') {
        const x = get(e.v, i, 'move'); if (!x) return { kind: 'int', ty: 'i32' };
        if (x.kind === 'owned' || (x.kind === 'ref' && x.refMut)) {
          const L = loans.find(l => l.target === e.v && live(l, i));
          if (L) { badLoans.add(L); err('E0505', `cannot move out of \`${e.v}\` because it is borrowed`, [lab(i, e.v, `move out of \`${e.v}\` occurs here`, true, s.raw.indexOf('=') + 1), lab(L.idx, L.site, `borrow of \`${e.v}\` occurs here`, false), later(L, i) && { ...later(L, i), text: 'borrow later used here' }, lab(x.decl, e.v, `binding \`${e.v}\` declared here`, false, x.declCol)]); }
          x.moved = i; if (x.kind === 'ref') loans.filter(l => l.holders.includes(e.v)).forEach(l => l.holders.push(into)); return { kind: x.kind, ty: x.ty, refMut: x.refMut };
        }
        if (x.kind === 'ref') loans.filter(l => l.holders.includes(e.v)).forEach(l => l.holders.push(into));
        else conflictCopy(e.v, i);
        return { kind: x.kind, ty: x.ty, refMut: x.refMut };
      }
      if (e.k === 'bref' || e.k === 'bmut') {
        const x = get(e.v, i, 'borrow'); if (!x) return { kind: 'ref', ty: '&?' }; const wm = e.k === 'bmut', site = wm ? '&mut ' + e.v : '&' + e.v;
        if (wm && !needMut(x, e.v, i, site)) { } else conflict(e.v, wm, i, site);
        const l = { target: e.v, mut: wm, holders: [into], idx: i, site }; loans.push(l); return { kind: 'ref', ty: wm ? '&mut ' + x.ty : '&' + x.ty, refMut: wm };
      }
      err('E9999', 'this mini checker does not understand that expression', [{ li: s.li, col: 0, len: s.text.length, text: 'unsupported', p: true }]); return { kind: 'int', ty: '?' };
    };
    const conflictCopy = (name, i) => { const L = loans.find(l => l.target === name && l.mut && live(l, i)); if (L) { badLoans.add(L); err('E0503', `cannot use \`${name}\` because it was mutably borrowed`, [lab(i, name, `use of borrowed \`${name}\``, true, S[i].raw.indexOf('=') + 1), lab(L.idx, L.site, `\`${name}\` is borrowed here`, false), later(L, i) && { ...later(L, i), text: 'borrow later used here' }]); } };
    S.forEach((s, i) => {
      if (s.k === 'open') scopes.push([]);
      else if (s.k === 'close') {
        const names = scopes.pop() || [];
        names.forEach(nm => { const v = vars[nm]; if (!v) return; loans.filter(l => l.target === nm && !l.holders.includes(nm)).forEach(l => { const hs = l.holders.filter(h => all[h] && all[h].end > i && (nll ? (last[h] ?? -1) > i : true) && !names.includes(h)); if (hs.length) { badLoans.add(l); const j = nll ? Math.max(...hs.map(h => last[h] ?? -1)) : null; err('E0597', `\`${nm}\` does not live long enough`, [lab(l.idx, l.site, 'borrowed value does not live long enough', true), lab(v.decl, nm, `binding \`${nm}\` declared here`, false, v.declCol), { li: s.li, col: s.raw.indexOf('}'), len: 1, text: `\`${nm}\` dropped here while still borrowed`, p: false }, j != null && j > i ? lab(j, hs.find(h => last[h] === j), 'borrow later used here', false) : null]); } }); delete vars[nm]; });
      } else if (s.k === 'let') { const val = rhsVal(s.rhs, i, s.name); declare(s.name, s.rhs ? val.kind : 'uninit', i, { mut: s.mut, ty: val.ty, refMut: val.refMut }); }
      else if (s.k === 'assign') {
        const v = vars[s.name]; if (s.star) { const x = get(s.name, i, 'copy'); if (x && !(x.kind === 'ref' && x.refMut)) err('E0594', `cannot assign to \`*${s.name}\`, which is behind a \`&\` reference`, [lab(i, '*' + s.name, '`' + s.name + '` is a `&` reference, so the data it refers to cannot be written', true)]); rhsVal(s.rhs, i, '_'); }
        else if (!v) get(s.name, i, 'copy');
        else {
          if (v.kind !== 'uninit' && !v.mut) err('E0384', `cannot assign twice to immutable variable \`${s.name}\``, [lab(i, s.name + ' =', 'cannot assign twice to immutable variable', true), lab(v.decl, s.name, `first assignment to \`${s.name}\``, false, v.declCol)]);
          const L = loans.find(l => l.target === s.name && live(l, i)); if (L && v.kind !== 'uninit') { badLoans.add(L); err('E0506', `cannot assign to \`${s.name}\` because it is borrowed`, [lab(i, s.name + ' =', `\`${s.name}\` is assigned to here but it was already borrowed`, true), lab(L.idx, L.site, `\`${s.name}\` is borrowed here`, false), later(L, i) && { ...later(L, i), text: 'borrow later used here' }]); }
          const val = rhsVal(s.rhs, i, s.name); v.kind = val.kind; v.ty = val.ty; v.refMut = val.refMut; v.moved = null;
        }
      } else if (s.k === 'print') s.args.forEach(a => { const x = get(a, i, 'borrow'); if (x && x.kind !== 'ref') { if (x.kind === 'int' || x.kind === 'str') conflict(a, false, i, a); else conflict(a, false, i, a, s.raw.indexOf(',')); } });
      else if (s.k === 'method') {
        const x = get(s.name, i, 'borrow'); if (x) { const wm = MUTM.includes(s.meth), site = s.name + '.' + s.meth; if (wm) { if (needMut(x, s.name, i, site) && x.kind !== 'ref') conflict(s.name, true, i, s.text); } else if (x.kind !== 'ref') conflict(s.name, false, i, s.text); }
        s.args.forEach(a => get(a, i, 'copy'));
      } else if (s.k === 'call') s.args.forEach(e => { if (e.k === 'var') rhsVal(e, i, '_'); else if (e.k === 'bref' || e.k === 'bmut') { const x = get(e.v, i, 'borrow'); if (x) { const wm = e.k === 'bmut'; if (!wm || needMut(x, e.v, i, '&mut ' + e.v)) conflict(e.v, wm, i, (wm ? '&mut ' : '&') + e.v); } } });
      else if (s.k === 'bad') err('E9999', 'this mini checker does not understand that statement', [{ li: s.li, col: s.raw.length - s.raw.trimStart().length, len: s.text.length, text: 'unsupported (try let, &, &mut, println!, calls, braces)', p: true }]);
    });
    // spans for the timeline
    const spans = { vars: [], loans: [] };
    Object.values(all).forEach(v => spans.vars.push({ name: v.name, from: v.decl, to: v.moved != null ? v.moved : v.end > n - 1 ? n - 1 : v.end, moved: v.moved != null, kind: v.kind }));
    loans.forEach(l => { const to = nll ? Math.max(l.idx, laterUse(l)) : Math.min(n - 1, Math.max(...l.holders.map(h => all[h] ? all[h].end : n)) ); spans.loans.push({ holder: l.holders[0], target: l.target, mut: l.mut, from: l.idx, to, bad: badLoans.has(l) }); });
    return { S, errs, spans, raw };
  }
  function fmtErr(e, raw) {
    const ls = e.labels.slice().sort((a, b) => a.li - b.li || a.col - b.col), w = String(Math.max(...ls.map(l => l.li)) + 1).length, pad = ' '.repeat(w);
    let o = `<span class="e"><b>error[${e.code}]</b>: ${esc(e.title)}</span>\n<span class="d">${pad}--&gt; line ${ls.find(l => l.p).li + 1}</span>\n<span class="d">${pad} |</span>\n`, prev = null;
    ls.forEach(l => { if (prev !== l.li) { if (prev != null && l.li - prev > 1) o += `<span class="d">...</span>\n`; o += `<span class="d">${String(l.li + 1).padStart(w)} |</span> ${esc(raw[l.li])}\n`; } prev = l.li;
      o += `<span class="d">${pad} |</span> ${' '.repeat(l.col)}<span class="${l.p ? 'e' : 'g'}">${(l.p ? '^' : '-').repeat(Math.max(1, l.len))} ${esc(l.text)}</span>\n`; });
    return o;
  }
  const PRE = {
    move: ['Move', 'let s = String::from("hi");\nlet t = s;\nprintln!("{}", s);'],
    twomut: ['Two &mut', 'let mut s = String::from("hi");\nlet a = &mut s;\nlet b = &mut s;\na.push_str("!");'],
    mixed: ['&mut + &', 'let mut v = vec![1, 2, 3];\nlet first = &v;\nv.push(4);\nprintln!("{}", first);'],
    dangle: ['Dangling', 'let r;\n{\n    let x = 5;\n    r = &x;\n}\nprintln!("{}", r);'],
    nll: ['NLL ok', 'let mut s = String::from("hi");\nlet r = &s;\nprintln!("{}", r);\nlet m = &mut s;\nm.push_str("!");\nprintln!("{}", m);'],
    fix: ['Fixed', 'let s = String::from("hi");\nlet t = s.clone();\nprintln!("{} {}", s, t);'],
  };
  function outHTML(A) {
    if (!A.errs.length) return `<span class="g"><b>OK</b>: this program passes the mini checker (real rustc would compile it).</span>`;
    return A.errs.map(e => fmtErr(e, A.raw)).join('\n') + `<span class="d">error: could not compile (${A.errs.length} error${A.errs.length > 1 ? 's' : ''}). Output is simplified, rustc-style.</span>`;
  }
  function checkerScene(api) {
    const st = api.st;
    api.stage.innerHTML = `<div class="lkz-wrap"><div class="lkz-lab">Edit the program (a Rust-like subset)</div><textarea class="lkz-ta" id="lkz-src" rows="6" spellcheck="false"></textarea><div class="lkz-lab">Mini borrow checker says</div><div class="lkz-out" id="lkz-out" style="flex:1;min-height:150px"></div></div>`;
    const ta = api.stage.querySelector('#lkz-src'), out = api.stage.querySelector('#lkz-out');
    ta.value = st.src; const run = () => { st.src = ta.value; st.A = analyze(st.src, true); out.innerHTML = outHTML(st.A); api.refresh(); };
    ta.addEventListener('input', run);
    const o = api.overlay(Object.entries(PRE).map(([k, v]) => `<button class="sbtn" data-k="${k}">${v[0]}</button>`).join(''), 'top');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { ta.value = PRE[b.dataset.k][1]; run(); } });
    run();
  }
  // timeline
  function lineSVG(A, nll) {
    const S = A.S, n = S.length, rh = 32, x0 = 14, y0 = 64, cw = 58;
    const cols = [...A.spans.vars.filter(v => v.kind !== 'uninit' || true).map(v => ({ t: 'v', ...v })), ...A.spans.loans.map(l => ({ t: 'l', ...l }))];
    const codeW = 380; let s = '';
    S.forEach((st, i) => { s += `<text class="lkz-m" x="${x0}" y="${y0 + i * rh + 20}" style="font-size:14px"><tspan class="lkz-s" style="fill:var(--ink3);font-size:11px">${i + 1}  </tspan>${esc(st.raw.replace(/\t/g, '  ').replace(/^(\s*)/, m => ' '.repeat(m.length)))}</text>`; });
    cols.forEach((c, j) => {
      const x = x0 + codeW + 16 + j * cw, y1 = y0 + c.from * rh + 6, y2 = y0 + c.to * rh + 26;
      if (c.t === 'v') s += `<text class="lkz-s" x="${x}" y="${y0 - 28}" text-anchor="middle">${c.name}</text><text class="lkz-s" x="${x}" y="${y0 - 16}" text-anchor="middle" style="font-size:9px">owner</text><rect x="${x - 4}" y="${y1}" width="8" height="${Math.max(10, y2 - y1)}" rx="4" fill="${c.moved ? 'var(--ink3)' : 'var(--ink2)'}" opacity=".55"/>${c.moved ? `<text class="lkz-s" x="${x}" y="${y2 + 12}" text-anchor="middle" style="font-size:9px;fill:var(--bad)">moved</text>` : ''}`;
      else s += `<text class="lkz-s" x="${x}" y="${y0 - 28}" text-anchor="middle" style="fill:${c.bad ? 'var(--bad)' : c.mut ? 'var(--on)' : BLUE}">${c.holder}</text><text class="lkz-s" x="${x}" y="${y0 - 16}" text-anchor="middle" style="font-size:9px">${c.mut ? '&amp;mut ' : '&amp;'}${c.target}</text><rect x="${x - 7}" y="${y1}" width="14" height="${Math.max(10, y2 - y1)}" rx="5" fill="${c.bad ? BAD : c.mut ? ON : BLUE}" opacity=".8"/>`;
    });
    return SVG(Math.max(680, x0 + codeW + 40 + cols.length * cw), y0 + n * rh + 56, `<text class="lkz-b" x="${x0}" y="24">${nll ? 'Non-lexical lifetimes (Rust 2018+)' : 'Lexical lifetimes (the old rule)'}</text>` + s + `<text class="lkz-s" x="${x0}" y="${y0 + n * rh + 20}">grey bar: how long a variable owns its value · coloured bar: how long a borrow is live</text><text class="lkz-s" x="${x0}" y="${y0 + n * rh + 36}">red: a borrow involved in an error</text>`);
  }

  // ---------- 5. escape hatches ----------
  const ex0 = () => ({ tab: 'copy', ty: 'String', b: null, nb: 0, rc: 1, hs: ['a'], nh: 1, shared: 0, mutb: false, msg: '' });
  function exSVG(x) {
    let s = '';
    if (x.tab === 'copy') {
      const str = x.ty === 'String';
      s += `<rect x="40" y="70" width="${str ? 90 : 110}" height="44" rx="9" fill="${x.b === 'moved' ? 'var(--panel2)' : 'var(--panel)'}" stroke="${x.b === 'moved' ? BAD : 'var(--ink2)'}" stroke-width="2" ${x.b === 'moved' ? 'stroke-dasharray="5 3"' : ''}/><text class="lkz-m" x="${str ? 85 : 95}" y="${str ? 98 : 88}" text-anchor="middle" style="${x.b === 'moved' ? 'text-decoration:line-through;opacity:.5' : ''}">${str ? 'a' : 'a = 5'}</text>`;
      if (!str) s += `<text class="lkz-s" x="95" y="104" text-anchor="middle" style="font-size:9px">stack</text>`;
      if (str) s += `<rect x="330" y="50" width="120" height="44" rx="10" fill="${x.b === 'moved' ? 'var(--panel2)' : 'var(--accent-soft)'}" stroke="${ACC}" stroke-width="2.5"/><text class="lkz-m" x="390" y="77" text-anchor="middle">"hi"</text><text class="lkz-s" x="340" y="46">heap</text><path d="M130 92 C 220 92, 250 72, 326 72" fill="none" stroke="${x.b === 'moved' ? BAD : ACC}" stroke-width="3" stroke-dasharray="${x.b === 'moved' ? '6 4' : ''}" marker-end="url(#lkz-a${x.b === 'moved' ? 1 : 2})"/>`;
      if (x.b === 'copy') s += `<rect x="40" y="160" width="110" height="44" rx="9" fill="var(--panel)" stroke="var(--ink2)" stroke-width="2"/><text class="lkz-m" x="95" y="178" text-anchor="middle">b = 5</text><text class="lkz-s" x="95" y="194" text-anchor="middle" style="font-size:9px">own copy (stack)</text>`;
      if (x.b === 'moved') s += `<rect x="40" y="160" width="90" height="44" rx="9" fill="var(--accent-soft)" stroke="${ACC}" stroke-width="2"/><text class="lkz-m" x="85" y="188" text-anchor="middle">b</text><path d="M130 182 C 220 182, 250 100, 326 78" fill="none" stroke="${ACC}" stroke-width="3" marker-end="url(#lkz-a2)"/>`;
      if (x.b === 'clone') s += `<rect x="40" y="160" width="90" height="44" rx="9" fill="var(--accent-soft)" stroke="${ACC}" stroke-width="2"/><text class="lkz-m" x="85" y="188" text-anchor="middle">b</text><rect x="330" y="150" width="120" height="44" rx="10" fill="var(--accent-soft)" stroke="${ACC}" stroke-width="2.5"/><text class="lkz-m" x="390" y="177" text-anchor="middle">"hi"</text><text class="lkz-s" x="340" y="146">second heap block</text><path d="M130 182 C 220 182, 250 172, 326 172" fill="none" stroke="${ACC}" stroke-width="3" marker-end="url(#lkz-a2)"/>`;
      s += `<text class="lkz-t" x="340" y="280" text-anchor="middle">${x.msg || (str ? 'String owns heap memory, so assignment moves it. Clone copies the heap block (an explicit, visible cost).' : 'i32 is Copy: assignment copies the bits, so both names stay valid.')}</text>`;
    } else if (x.tab === 'rc') {
      s += `<rect x="360" y="60" width="200" height="110" rx="14" fill="${x.rc ? 'var(--accent-soft)' : 'var(--panel2)'}" stroke="${x.rc ? ACC : BAD}" stroke-width="3" ${x.rc ? '' : 'stroke-dasharray="7 5"'}/><text class="lkz-s" x="374" y="82">HEAP · Rc&lt;String&gt;</text><text class="lkz-b" x="460" y="122" text-anchor="middle">${x.rc ? '"hi"' : 'freed'}</text><text class="lkz-m" x="460" y="152" text-anchor="middle" style="fill:var(--accent)">strong_count = ${x.rc}</text>`;
      x.hs.forEach((h, i) => { const y = 40 + i * 44; s += `<g data-id="h${i}"><rect x="60" y="${y}" width="90" height="34" rx="8" fill="var(--panel)" stroke="var(--ink2)" stroke-width="2"/><text class="lkz-m" x="105" y="${y + 22}" text-anchor="middle">${h}</text><path d="M150 ${y + 17} C 250 ${y + 17}, 280 115, 356 115" fill="none" stroke="${ACC}" stroke-width="2.5" marker-end="url(#lkz-a2)"/></g>`; });
      s += `<text class="lkz-t" x="340" y="${Math.max(260, 60 + x.hs.length * 44 + 10)}" text-anchor="middle">${x.msg || 'Rc::clone only bumps the count. Click a handle to drop it. At zero, the value is freed.'}</text>`;
    } else {
      s += `<rect x="230" y="60" width="220" height="110" rx="14" fill="var(--accent-soft)" stroke="${x.panic ? BAD : ACC}" stroke-width="3"/><text class="lkz-s" x="244" y="82">RefCell&lt;i32&gt; · runtime flag</text><text class="lkz-b" x="340" y="122" text-anchor="middle">42</text><text class="lkz-m" x="340" y="152" text-anchor="middle" style="fill:${x.mutb ? 'var(--on)' : 'var(--accent)'}">${x.mutb ? '1 mutable borrow' : x.shared + ' shared borrow' + (x.shared === 1 ? '' : 's')}</text>`;
      s += `<text class="lkz-t" x="340" y="${x.panic ? 214 : 230}" text-anchor="middle" style="${x.panic ? 'fill:var(--bad);font-weight:800' : ''}">${x.msg || 'borrow() and borrow_mut() check the rules while the program runs.'}</text>`;
      if (x.panic) s += `<text class="lkz-s" x="340" y="236" text-anchor="middle">The same mistake with plain &amp;mut would have been a compile error.</text>`;
    }
    return SVG(680, 300, s);
  }

  // ---------- 6. other languages ----------
  const LG = {
    rust: { n: 'Rust', free: 'Drop::drop, at the closing brace, in reverse order of declaration', share: 'Rc / Arc (explicit)', cyc: 'Rc cycles leak (use Weak)', cost: 'compile-time rules; no runtime cost', dtor: 'drop(', code: ['{', '    let a = Guard::new("a");', '    let b = Guard::new("b");', '    let c = Guard::new("c");', '}   // drops c, then b, then a'] },
    cpp: { n: 'C++', free: 'destructor ~T(), at the closing brace, in reverse order of declaration (RAII)', share: 'std::shared_ptr; unique_ptr is move-only', cyc: 'shared_ptr cycles leak (use weak_ptr)', cost: 'you must follow the rules; the compiler does not check lifetimes', dtor: '~', code: ['{', '    Guard a("a");', '    Guard b("b");', '    Guard c("c");', '}   // ~Guard() runs for c, b, a'] },
    swift: { n: 'Swift', free: 'ARC: when a class instance\'s strong count reaches zero, deinit runs', share: 'every class reference is counted (automatic)', cyc: 'cycles leak unless one side is weak or unowned', cost: 'retain/release traffic inserted by the compiler', dtor: 'deinit ', code: ['do {', '    let a = Guard("a")', '    let b = Guard("b")', '    let c = Guard("c")', '}   // counts hit 0: deinit runs (order is not guaranteed by the language)'] },
  };
  const lg0 = () => ({ k: 'rust', n: 0 });
  function lgSVG(g) {
    const L2 = LG[g.k], order = g.k === 'swift' ? ['a', 'b', 'c'] : ['c', 'b', 'a']; let s = '';
    ['a', 'b', 'c'].forEach((nm, i) => { const done = order.indexOf(nm) < g.n, x = 40 + i * 140; s += `<rect x="${x}" y="40" width="110" height="80" rx="12" fill="${done ? 'var(--panel2)' : 'var(--accent-soft)'}" stroke="${done ? BAD : ACC}" stroke-width="2.5" ${done ? 'stroke-dasharray="6 4"' : ''}/><text class="lkz-b" x="${x + 55}" y="86" text-anchor="middle" style="${done ? 'opacity:.4' : ''}">${nm}</text>${done ? `<text class="lkz-s" x="${x + 55}" y="108" text-anchor="middle" style="fill:var(--bad)">freed #${order.indexOf(nm) + 1}</text>` : `<text class="lkz-s" x="${x + 55}" y="108" text-anchor="middle">alive</text>`}`; });
    s += `<rect x="470" y="40" width="190" height="80" rx="12" fill="var(--panel)" stroke="var(--line)"/><text class="lkz-s" x="482" y="62">${L2.n.toUpperCase()}</text><text class="lkz-t" x="482" y="84">${g.n === 0 ? 'scope still open' : g.n < 3 ? 'scope closing...' : 'scope closed'}</text>`;
    const rows = [['When is it freed?', L2.free], ['Sharing', L2.share], ['Cycles', L2.cyc], ['Cost', L2.cost]];
    rows.forEach(([k, v], i) => { const y = 150 + i * 36; s += `<rect class="lkz-slot" x="30" y="${y}" width="630" height="30" rx="7"/><text class="lkz-s" x="42" y="${y + 19}" style="fill:var(--accent)">${k}</text><text class="lkz-t" x="170" y="${y + 19}" style="font-size:11px">${v}</text>`; });
    return SVG(680, 310, s);
  }

  // ---------- 7. Send and Sync ----------
  const TY = [['i32', 1, 1], ['String', 1, 1], ['Rc<i32>', 0, 0], ['Arc<i32>', 1, 1], ['RefCell<i32>', 1, 0], ['Cell<i32>', 1, 0], ['Mutex<i32>', 1, 1], ['Arc<Mutex<i32>>', 1, 1], ['Arc<RefCell<i32>>', 0, 0], ['*mut i32', 0, 0]];
  function ssSVG(sel) {
    let s = `<text class="lkz-s" x="26" y="22">click a type</text><text class="lkz-s" x="236" y="22" text-anchor="middle">Send</text><text class="lkz-s" x="300" y="22" text-anchor="middle">Sync</text>`;
    TY.forEach(([t, se, sy], i) => { const y = 32 + i * 28; s += `<g data-id="${i}"><rect x="20" y="${y}" width="300" height="25" rx="7" fill="${sel === i ? 'var(--accent-soft)' : 'var(--panel)'}" stroke="${sel === i ? ACC : 'var(--line)'}" stroke-width="1.5"/><text class="lkz-m" x="30" y="${y + 17}">${esc(t)}</text><text class="lkz-m" x="236" y="${y + 17}" text-anchor="middle" style="fill:${se ? 'var(--accent)' : 'var(--bad)'}">${se ? '✓' : '✗'}</text><text class="lkz-m" x="300" y="${y + 17}" text-anchor="middle" style="fill:${sy ? 'var(--accent)' : 'var(--bad)'}">${sy ? '✓' : '✗'}</text></g>`; });
    const [t, se, sy] = TY[sel];
    const box = (y, title, code, ok, msg) => `<rect x="340" y="${y}" width="320" height="130" rx="12" fill="${ok ? 'var(--accent-soft)' : 'color-mix(in srgb,var(--bad) 12%,var(--panel))'}" stroke="${ok ? ACC : BAD}" stroke-width="2"/><text class="lkz-b" x="354" y="${y + 24}">${title}</text><text class="lkz-m" x="354" y="${y + 48}" style="font-size:11px">${code}</text><text class="lkz-b" x="354" y="${y + 76}" style="fill:${ok ? 'var(--accent)' : 'var(--bad)'}">${ok ? 'compiles' : 'error[E0277]'}</text>${msg.map((l, i) => `<text class="lkz-t" x="354" y="${y + 96 + i * 15}" style="font-size:11px">${l}</text>`).join('')}`;
    s += box(28, '1. Move it into a thread', `thread::spawn(move || use(x));  // x: ${esc(t)}`, se, se ? ['The type is Send: ownership may cross threads.'] : [`\`${esc(t)}\` cannot be sent between threads safely`, `help: the trait \`Send\` is not implemented`]);
    s += box(172, '2. Share a reference', `&x used from two threads;      // x: ${esc(t)}`, sy, sy ? ['The type is Sync: &T may be used by many threads.'] : [`\`${esc(t)}\` cannot be shared between threads safely`, `help: the trait \`Sync\` is not implemented`]);
    s += `<text class="lkz-s" x="340" y="326">simplified: rustc-style wording</text>`;
    return SVG(680, 340, s);
  }

  L.ownA = { analyze, fmtErr, PRE };
  Course.register({
    id: 'ownership',
    state: () => ({ mem: mem0('uaf'), ru: ru0(), src: PRE.move[1], nll: true, ex: ex0(), lg: lg0(), ss: 2, A: null }),
    steps: [
      {
        title: 'Memory bugs, drawn', tag: 'Play',
        body: `<p>In C you manage memory by hand, and the compiler lets you keep a pointer after its data is gone. Pick a bug, press <b>Next line</b>, and watch a pointer <b>outlive its data</b>.</p>
               <p>These are the bugs Rust's <b>ownership</b> rules rule out at compile time. (The <a href="#/gc">previous lesson</a> showed the runtime alternative.)</p>`,
        note: ['Real life', 'Memory-safety bugs like these are a major source of serious security vulnerabilities in large C and C++ code bases, which is a big reason Rust exists.'],
        scene(api) {
          const st = api.st, draw = () => { api.svg(memSVG(st.mem)); api.refresh(); };
          const o = api.overlay(Object.entries(SC).map(([k, v]) => `<button class="sbtn ${st.mem.k === k ? 'pri' : ''}" data-k="${k}">${v.name}</button>`).join('') + `<button class="sbtn pri" data-a="n">Next line</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { st.mem = mem0(b.dataset.k); o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); } else if (b.dataset.a === 'n') memStep(st.mem); else st.mem = mem0(st.mem.k); draw(); });
          draw();
        },
        code: st => { const sc = SC[st.mem.k]; return { title: 'C: ' + sc.name, lines: sc.lines.map(l => { const m = l.indexOf('//'); return m < 0 ? esc(l) : esc(l.slice(0, m)) + C(esc(l.slice(m))); }), hl: st.mem.i >= 0 ? [st.mem.i] : [] }; },
        panel: st => ({ title: 'What the toolchain says', rows: [{ k: 'Scenario', v: SC[st.mem.k].name }, { k: 'Status', v: st.mem.bad ? 'undefined behaviour' : 'fine so far', hl: !!st.mem.bad }], foot: SC[st.mem.k].real }),
      },
      {
        title: 'The three rules', tag: 'Concept',
        body: `<p>Rust's answer is three rules: each value has <b>one owner</b>; <b>moving</b> transfers ownership; and you may have <b>many <code>&amp;T</code> or one <code>&amp;mut T</code></b>, never both.</p>
               <p>Try each action. Illegal ones show the real error code Rust would give.</p>`,
        note: ['Idea', 'When the owner goes out of scope the value is dropped, exactly once. One owner means one free: no double free, no use after free, and no GC needed. (Leaks are still possible, for example Rc cycles.)'],
        scene(api) {
          const st = api.st, draw = () => { api.svg(ruSVG(st.ru)); api.refresh(); };
          const o = api.overlay(`<button class="sbtn pri" data-a="move">move: let b = a</button><button class="sbtn" data-a="ref">&amp; borrow</button><button class="sbtn" data-a="mut">&amp;mut borrow</button><button class="sbtn" data-a="read">read owner</button><button class="sbtn" data-a="old">read old name a</button><button class="sbtn" data-a="end">last use of borrows</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'r') st.ru = ru0(); else ruAct(st.ru, b.dataset.a); draw(); });
          draw();
        },
        code: () => ({ title: 'Rust', lines: [`${K('let')} a = String::from(${S('"hi"')});`, `${K('let')} mut b = a;        ${C('// move: a is dead')}`, `${K('let')} r = &b;           ${C('// shared borrow')}`, `${K('let')} m = &${K('mut')} b;       ${C('// ERROR while r is live')}`, `println!(${S('"{}"')}, r);`], hl: [] }),
        panel: st => ({ title: 'Live state', rows: [{ k: 'Owner', v: NM[st.ru.k] }, { k: 'Shared borrows', v: st.ru.loans.filter(l => !l.m).length }, { k: 'Mutable borrow', v: st.ru.loans.some(l => l.m) ? 'yes' : 'no' }, { k: 'Last error', v: st.ru.err || 'none', hl: !!st.ru.err }], foot: 'The error codes are real rustc codes. E0382 is "use of moved value", E0499 two mutable borrows, E0502 mutable together with immutable, E0505 move while borrowed.' }),
      },
      {
        title: 'A mini borrow checker', tag: 'Play',
        body: `<p>This page contains a <b>small real borrow checker</b>. It reads your lines and tracks moves, loans and scopes. Edit the code, or load an example, and read the errors.</p>
               <p>It understands <code>let</code>, <code>&amp;</code>, <code>&amp;mut</code>, moves, method calls, <code>println!</code>, and <code>{ }</code> blocks.</p>`,
        note: ['Simplified', 'rustc is not installed here, so messages are produced by this page in rustc\'s format and wording. Real rustc checks far more and may phrase things differently.'],
        scene: checkerScene,
        code: st => ({ title: 'Checker algorithm', lines: ['for each statement i, in order:', '  use of a moved name        → E0382', '  &mut x while a loan on x is live → E0499 / E0502', '  &x while a &mut loan is live     → E0502', '  move x while borrowed       → E0505', '  mutate a non-mut binding    → E0596', '  } closes scope, loan outlives x  → E0597', '', 'a loan is live while its holder is used later'], hl: [] }),
        panel: st => ({ title: 'Result', rows: [{ k: 'Statements', v: st.A ? st.A.S.length : 0 }, { k: 'Errors', v: st.A ? st.A.errs.length : 0, hl: !!(st.A && st.A.errs.length) }, { k: 'Codes', v: st.A && st.A.errs.length ? st.A.errs.map(e => e.code).join(' ') : 'none' }], foot: 'Names are assumed unique; loops, functions and generics are out of scope.' }),
      },
      {
        title: 'Lifetimes as spans', tag: 'Play',
        body: `<p>A <b>lifetime</b> is just how long a reference stays valid. Here each variable and each borrow is a bar on a timeline of your program. A conflict is two bars that overlap illegally.</p>
               <p>Flip <b>NLL</b> off to see the old lexical rule: a borrow lasted until the end of its scope. Modern Rust ends it at the <b>last use</b>.</p>`,
        note: ['History', 'Non-lexical lifetimes shipped for the 2018 edition in Rust 1.31 (December 2018) and later for all editions. Programs that used to need extra braces now simply compile.'],
        scene(api) {
          const st = api.st; const draw = () => { st.A = analyze(st.src, st.nll); api.svg(lineSVG(st.A, st.nll)); api.refresh(); };
          const o = api.overlay(Object.entries(PRE).map(([k, v]) => `<button class="sbtn" data-k="${k}">${v[0]}</button>`).join('') + `<button class="sbtn pri" data-a="nll"></button>`, 'bottom');
          const lab = () => o.querySelector('[data-a=nll]').textContent = 'Lifetimes: ' + (st.nll ? 'NLL (last use)' : 'lexical (scope end)');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) st.src = PRE[b.dataset.k][1]; else st.nll = !st.nll; lab(); draw(); });
          lab(); draw();
        },
        code: st => ({ title: 'The program', lines: st.src.split('\n').filter(l => l.trim()).map(esc), hl: [] }),
        panel: st => ({ title: 'Verdict', rows: [{ k: 'Mode', v: st.nll ? 'NLL' : 'lexical' }, { k: 'Errors', v: st.A ? st.A.errs.length : 0, hl: !!(st.A && st.A.errs.length) }, { k: 'Codes', v: st.A && st.A.errs.length ? st.A.errs.map(e => e.code).join(' ') : 'none' }], foot: 'Load "NLL ok" and toggle the mode: same code, different verdict. The code you edited in the previous step is shown here too.' }),
      },
      {
        title: 'Escape hatches', tag: 'Play',
        body: `<p>Not every program fits one-owner-one-borrower. <b>Copy</b> types duplicate freely; <b>Clone</b> makes an explicit deep copy; <b>Rc / Arc</b> share ownership with a count; <b>RefCell</b> moves the borrow check to <b>run time</b>.</p>
               <p>Try each tab. <code>Arc</code> is the thread-safe <code>Rc</code>.</p>`,
        note: ['Trade-off', 'These tools put cost back where you ask for it: a copy, a count, or a possible panic. The default stays cheap and checked at compile time.'],
        scene(api) {
          const st = api.st, x = st.ex, draw = () => { api.svg(exSVG(x)); api.refresh(); };
          const btns = () => ({ copy: `<button class="sbtn pri" data-a="let">let b = a;</button><button class="sbtn" data-a="clone">let b = a.clone();</button><button class="sbtn" data-a="ty"></button><button class="sbtn" data-a="r">Reset</button>`, rc: `<button class="sbtn pri" data-a="rc">Rc::clone(&amp;a)</button><button class="sbtn" data-a="r">Reset</button>`, cell: `<button class="sbtn pri" data-a="bor">borrow()</button><button class="sbtn pri" data-a="bm">borrow_mut()</button><button class="sbtn" data-a="rel">release</button><button class="sbtn" data-a="r">Reset</button>` });
          const o = api.overlay('', 'bottom'), t = api.overlay('', 'top');
          const build = () => { o.innerHTML = btns()[x.tab]; const ty = o.querySelector('[data-a=ty]'); if (ty) ty.textContent = 'type: ' + x.ty; t.innerHTML = `<div class="lkz-seg">${[['copy', 'Copy / Clone'], ['rc', 'Rc / Arc'], ['cell', 'RefCell']].map(([k, v]) => `<button class="${x.tab === k ? 'on' : ''}" data-tab="${k}">${v}</button>`).join('')}</div>`; };
          const reset = () => Object.assign(x, ex0(), { tab: x.tab });
          t.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { x.tab = b.dataset.tab; reset(); build(); draw(); } });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === 'r') reset(); else if (a === 'ty') { x.ty = x.ty === 'String' ? 'i32' : 'String'; x.b = null; x.msg = ''; }
            else if (a === 'let') { if (x.b) return; x.b = x.ty === 'String' ? 'moved' : 'copy'; x.msg = x.ty === 'String' ? 'let b = a;  moved. Using a now is error E0382.' : 'let b = a;  copied. a is still valid.'; }
            else if (a === 'clone') { if (x.b) return; x.b = x.ty === 'String' ? 'clone' : 'copy'; x.msg = x.ty === 'String' ? 'a.clone() allocated a second block. Both owners are valid.' : 'Copy types are cloned by copying bits.'; }
            else if (a === 'rc') { if (!x.rc) return; x.nh++; x.hs.push(NM[x.nh - 1] || 'h' + x.nh); x.rc++; x.msg = `Rc::clone: strong_count is now ${x.rc}. No data was copied.`; }
            else if (a === 'bor') { if (x.mutb) { x.panic = 1; x.msg = 'PANIC at run time: BorrowError (already mutably borrowed)'; } else { x.shared++; x.msg = 'borrow(): shared count goes up.'; } }
            else if (a === 'bm') { if (x.mutb || x.shared) { x.panic = 1; x.msg = 'PANIC at run time: BorrowMutError (already borrowed)'; } else { x.mutb = true; x.msg = 'borrow_mut(): exclusive flag set.'; } }
            else if (a === 'rel') { x.shared = 0; x.mutb = false; x.panic = 0; x.msg = 'Guards dropped: flags cleared.'; }
            draw(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g || x.tab !== 'rc') return; x.hs.splice(+g.dataset.id.slice(1), 1); x.rc--; x.msg = x.rc ? `drop(handle): strong_count is now ${x.rc}.` : 'Last handle dropped: count reached 0, the value is freed.'; draw(); });
          build(); draw();
        },
        code: st => st.ex.tab === 'copy' ? { title: 'Copy vs Clone', lines: [`${K('let')} a = ${N(5)};`, `${K('let')} b = a;           ${C('// i32 is Copy')}`, '', `${K('let')} s = String::from(${S('"hi"')});`, `${K('let')} t = s.clone();   ${C('// explicit deep copy')}`], hl: [] } : st.ex.tab === 'rc' ? { title: 'Rc', lines: [`${K('use')} std::rc::Rc;`, `${K('let')} a = Rc::new(String::from(${S('"hi"')}));`, `${K('let')} b = Rc::clone(&a);   ${C('// count = 2')}`, 'Rc::strong_count(&a);', `${C('// Arc: same API, atomic count, Send + Sync')}`], hl: [] } : { title: 'RefCell', lines: [`${K('use')} std::cell::RefCell;`, `${K('let')} c = RefCell::new(${N(42)});`, `${K('let')} r = c.borrow();`, `${K('let')} w = c.borrow_mut();  ${C('// panics: r is live')}`, `${C('// try_borrow_mut() returns Err instead')}`], hl: [] },
        panel: st => ({ title: 'Where is the check?', rows: [{ k: 'Plain & / &mut', v: 'compile time' }, { k: 'Rc / Arc', sub: 'shared ownership', v: 'runtime count' }, { k: 'RefCell', sub: 'interior mutability', v: 'runtime flag', hl: st.ex.tab === 'cell' }], foot: 'Rc cycles leak, just like the reference-counted cycles in the GC lesson. Weak<T> breaks them.' }),
      },
      {
        title: 'RAII, smart pointers, ARC', tag: 'Concept',
        body: `<p>Rust is not alone in tying memory to scope. <b>C++</b> uses <b>RAII</b>: destructors run when an object leaves scope. <b>Swift</b> uses <b>ARC</b>: the compiler inserts reference counting.</p>
               <p>Pick a language and close the scope. Same shape, different guarantees.</p>`,
        note: ['Key difference', 'C++ trusts you with pointers and references; Rust proves them. Swift counts every class reference for you at some runtime cost.'],
        scene(api) {
          const st = api.st, draw = () => { api.svg(lgSVG(st.lg)); api.refresh(); };
          const o = api.overlay(Object.entries(LG).map(([k, v]) => `<button class="sbtn ${st.lg.k === k ? 'pri' : ''}" data-k="${k}">${v.n}</button>`).join('') + `<button class="sbtn pri" data-a="c">Close scope: free next</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { st.lg = { k: b.dataset.k, n: 0 }; o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x === b)); } else if (b.dataset.a === 'c') st.lg.n = Math.min(3, st.lg.n + 1); else st.lg.n = 0; draw(); });
          draw();
        },
        code: st => ({ title: LG[st.lg.k].n, lines: LG[st.lg.k].code.map(l => { const m = l.indexOf('//'); return m < 0 ? esc(l) : esc(l.slice(0, m)) + C(esc(l.slice(m))); }), hl: [4] }),
        panel: st => ({ title: LG[st.lg.k].n, rows: [{ k: 'Frees', v: st.lg.k === 'swift' ? 'at count 0' : 'at scope end', hl: true }, { k: 'Shared', v: st.lg.k === 'cpp' ? 'shared_ptr' : st.lg.k === 'rust' ? 'Rc / Arc' : 'all classes' }, { k: 'Checked', v: st.lg.k === 'rust' ? 'by compiler' : 'by you / ARC' }], foot: 'Destruction order is the same in C++ and Rust for locals: reverse of declaration.' }),
      },
      {
        title: 'Send, Sync and unsafe', tag: 'Deep dive',
        body: `<p>The same two ideas prevent <b>data races</b>. <b>Send</b>: the value may move to another thread. <b>Sync</b>: <code>&amp;T</code> may be shared between threads. The compiler derives both automatically.</p>
               <p><code>Rc</code> (non-atomic count) lacks both, and <code>RefCell</code> (unsynchronised flag) lacks <code>Sync</code>, so misuse fails to compile. Click types.</p>`,
        note: ['unsafe', 'The <b>unsafe</b> keyword unlocks five extra abilities: dereference a raw pointer, call an unsafe function, access a mutable static, implement an unsafe trait, access union fields. It does not switch off the borrow checker.'],
        scene(api) { const st = api.st, draw = () => { api.svg(ssSVG(st.ss)); api.refresh(); }; onId(api, id => { st.ss = +id; draw(); }); draw(); },
        code: st => ({ title: 'Rust', lines: [`${K('let')} x = ${TY[st.ss][0].replace(/</g, '&lt;').replace(/>/g, '&gt;')}::new(..);  ${C('// pseudo')}`, `thread::spawn(${K('move')} || use(x));   ${C('// needs Send')}`, '', `${K('unsafe')} impl Send ${K('for')} MyType {}  ${C('// you promise')}`], hl: [1] }),
        panel: st => ({ title: TY[st.ss][0], rows: [{ k: 'Send', v: TY[st.ss][1] ? 'yes' : 'no', hl: !TY[st.ss][1] }, { k: 'Sync', v: TY[st.ss][2] ? 'yes' : 'no', hl: !TY[st.ss][2] }], foot: 'Arc&lt;T&gt; is Send + Sync only if T is both. Mutex&lt;T&gt; makes a Send type Sync by adding a lock.' }),
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Check what you know about ownership and borrowing.</p>`,
        scene(api) { api.svg(ruSVG(ru0())); },
        quiz: [
          { q: 'After <code>let t = s;</code> (s is a String), what happens to <code>s</code>?', o: ['It is copied', 'It is moved: using s is error E0382', 'It becomes a reference', 'Nothing'], a: 1, why: 'String is not Copy, so assignment transfers ownership.' },
          { q: 'Which is allowed at the same time on one value?', o: ['Two &mut borrows', 'One &mut and one &', 'Many & borrows', 'One owner and two owners'], a: 2, why: 'Many shared borrows, or exactly one mutable borrow, never both.' },
          { q: 'Why does <code>Rc&lt;T&gt;</code> not compile inside <code>thread::spawn</code>?', o: ['Rc is slow', 'Rc is not Send: its count is not atomic', 'Rc is always unsafe', 'Threads cannot hold pointers'], a: 1, why: 'Use Arc, whose count is atomic.' },
        ],
      },
    ],
  });
})();
