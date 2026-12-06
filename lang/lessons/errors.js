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
  css2.textContent = `.lkz-sl{display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 12px;font:700 13px var(--mono)}
    .lkz-pz{background:var(--code-bg);color:var(--code-ink);border-radius:10px;padding:10px 14px;font:600 13px/1.6 var(--mono);white-space:pre;overflow:auto}
    .lkz-opt{display:block;width:100%;text-align:left;border:1.5px solid var(--line);background:var(--panel);border-radius:10px;padding:8px 12px;margin:5px 0;cursor:pointer;font:600 13.5px var(--mono);color:var(--ink)}
    .lkz-opt:hover{border-color:var(--accent)} .lkz-opt.right{border-color:var(--accent);background:var(--accent-soft)} .lkz-opt.wrong{border-color:var(--bad)}
    .lkz-chipb{border:1.5px solid var(--line);background:var(--panel);border-radius:9px;padding:5px 10px;font:700 12.5px var(--mono);cursor:pointer;color:var(--ink);margin:3px} .lkz-chipb.on{border-color:var(--accent);background:var(--accent-soft)} .lkz-chipb.bad{border-color:var(--bad)}`;
  document.head.appendChild(css2);
  const BAD = 'var(--bad)', ACC = 'var(--accent)', ON = 'var(--on)';
  const hlc = l => { const m = l.indexOf('//'), h = l.indexOf('#'); const i = m >= 0 ? m : h; return i < 0 ? esc(l) : esc(l.slice(0, i)) + C(esc(l.slice(i))); };

  // ---------- 1. four ways ----------
  const LANGS = {
    c: { n: 'C (error codes)', note: 'Compiled with gcc and run on all three inputs.', lines: ['int sum_ages(const char *path, long *total) {', '  FILE *f = fopen(path, "r");', '  if (f == NULL) return -1;          /* errno says why */', '  /* ... per line: strtol, check the end pointer ... */', '  if (bad_number) { fclose(f); return -n - 1; }', '  *total += age;  /* ... */  return 0;', '}', 'int rc = sum_ages(path, &total);     /* caller must check */', 'if (rc == -1) printf("error: cannot open %s: %s\\n", path, strerror(errno));', 'else if (rc < 0) printf("error: line %d: invalid number\\n", -rc - 1);'],
      hl: { ok: [1, 5, 7], missing: [1, 2, 7, 8], bad: [1, 4, 7, 9] } },
    py: { n: 'Python (exceptions)', note: 'Run with python3 3.12 on all three inputs.', lines: ['def sum_ages(path):', '    total = 0', '    with open(path) as f:', '        for n, line in enumerate(f, 1):', '            name, age = line.strip().split(",")', '            try:', '                total += int(age)', '            except ValueError as e:', '                raise ValueError(f"line {n}: {e}") from None', '    return total', 'try:', '    print("sum=%d" % sum_ages(path))', 'except (OSError, ValueError) as e:', '    print("error:", e)'],
      hl: { ok: [2, 3, 6, 9, 11], missing: [2, 12, 13], bad: [3, 6, 7, 8, 12, 13] } },
    go: { n: 'Go (error values)', note: 'Run with a recent Go release on all three inputs.', lines: ['func sumAges(path string) (int, error) {', '    f, err := os.Open(path)', '    if err != nil {', '        return 0, err', '    }', '    defer f.Close()', '    // ... for each line:', '    age, err := strconv.Atoi(parts[1])', '    if err != nil {', '        return 0, fmt.Errorf("line %d: %w", n, err)', '    }', '    return total, nil', '}', 'total, err := sumAges(path)', 'if err != nil { fmt.Println("error:", err) }'],
      hl: { ok: [1, 5, 7, 11, 13], missing: [1, 2, 3, 13, 14], bad: [1, 5, 7, 8, 9, 13, 14] } },
    rs: { n: 'Rust (Result and ?)', note: 'Hand-written, not run: rustc is not installed on this machine.', lines: ['fn sum_ages(path: &str) -> Result<i32, String> {', '    let text = fs::read_to_string(path)', '        .map_err(|e| format!("cannot open {path}: {e}"))?;', '    let mut total = 0;', '    for (i, line) in text.lines().enumerate() {', '        let age = line.split(\',\').nth(1).unwrap_or("");', '        let n: i32 = age.parse().map_err(|e| format!("line {}: {e}", i + 1))?;', '        total += n;', '    }', '    Ok(total)', '}', 'match sum_ages(path) {', '    Ok(t) => println!("sum={t}"),', '    Err(e) => println!("error: {e}"),', '}'],
      hl: { ok: [1, 2, 6, 9, 12], missing: [1, 2, 13], bad: [1, 2, 6, 13] } },
  };
  const OUT = {
    c: { ok: 'sum=58', missing: 'error: cannot open missing.csv: No such file or directory', bad: 'error: line 2: invalid number' },
    py: { ok: 'sum=58', missing: "error: [Errno 2] No such file or directory: 'missing.csv'", bad: "error: line 2: invalid literal for int() with base 10: 'x7'" },
    go: { ok: 'sum=58', missing: 'error: open missing.csv: no such file or directory', bad: 'error: line 2: strconv.Atoi: parsing "x7": invalid syntax' },
    rs: { ok: 'sum=58', missing: 'error: cannot open missing.csv: No such file or directory (os error 2)', bad: 'error: line 2: invalid digit found in string' },
  };
  const INP = { ok: ['ages.csv', 'ana,31\nbo,27'], missing: ['missing.csv', '(file does not exist)'], bad: ['bad.csv', 'ana,31\nbo,x7'] };
  const sig = (k, inp) => `<div style="flex:1;min-width:0"><div class="lkz-lab">${LANGS[k].n}</div></div>`;
  function waysScene(api) {
    const st = api.st, w = st.w;
    const draw = () => {
      const [fn, body] = INP[w.inp], out = OUT[w.l][w.inp], bad = w.inp !== 'ok';
      api.stage.innerHTML = `<div class="lkz-wrap"><div class="lkz-cols"><div><div class="lkz-lab">Input file: ${fn}</div><div class="lkz-out" style="min-height:62px">${esc(body)}</div></div><div><div class="lkz-lab">Program output${w.l === 'rs' ? ' (hand-written)' : ' (real run)'}</div><div class="lkz-out" style="min-height:62px"><span class="${bad ? 'e' : 'g'}">${esc(out)}</span></div></div></div>
        <div class="lkz-lab">How ${LANGS[w.l].n} signals failure</div><div class="lkz-out" style="font-size:13px">${{ c: 'Every function returns a status. The caller must remember to look at it. errno carries the reason.', py: 'The failure jumps out of the function. Nobody has to check; nobody can forget, but it can also surprise you.', go: 'A second return value holds the error. Checking is explicit and visible on every call.', rs: 'The return type says it can fail. The compiler forces you to handle the Err case; ? passes it up.' }[w.l]}</div></div>`;
      api.refresh();
    };
    const o = api.overlay(`<div class="lkz-seg">${Object.entries(LANGS).map(([k, v]) => `<button class="${w.l === k ? 'on' : ''}" data-l="${k}">${v.n.split(' ')[0]}</button>`).join('')}</div><div class="lkz-seg">${Object.entries(INP).map(([k, v]) => `<button class="${w.inp === k ? 'on' : ''}" data-i="${k}">${v[0]}</button>`).join('')}</div>`, 'top');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) w.l = b.dataset.l; else w.inp = b.dataset.i; o.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.l ? x.dataset.l === w.l : x.dataset.i === w.inp)); draw(); });
    draw();
  }

  // ---------- 2. unwinding ----------
  const FR = [['main', 'try: load(kind)', 'except ValueError: ...'], ['load', 'try: parse(kind)', 'finally: print("load: finally")'], ['parse', 'try: leaf(kind)', 'finally: print("parse: finally")'], ['leaf', 'print("leaf: raising")', 'raise ValueError / KeyError']];
  function unwind(kind) {
    if (kind === 'ok') return [{ f: 3, t: 'leaf returns normally: no exception.' }, { f: 2, t: 'parse: finally runs even when nothing went wrong.', o: 'parse: finally' }, { f: 1, t: 'load: finally runs.', o: 'load: finally' }, { f: 0, t: 'main: the try body completes.', o: 'main: ok' }, { f: 0, t: 'Execution continues after the try block.', o: 'main: done' }];
    const nm = kind === 'value' ? 'ValueError' : 'KeyError';
    const e = [{ f: 3, t: `leaf raises ${nm}. The runtime starts unwinding.`, o: 'leaf: raising', x: 1 }, { f: 2, t: 'leaf has no handler: its frame is discarded. parse has a finally, so it runs.', o: 'parse: finally', x: 1 }, { f: 1, t: 'parse is discarded. load runs its finally.', o: 'load: finally', x: 1 }];
    if (kind === 'value') e.push({ f: 0, t: 'main has except ValueError: it matches. Unwinding stops here.', o: 'main: caught ValueError' }, { f: 0, t: 'Execution continues after the try block.', o: 'main: done' });
    else e.push({ f: 0, t: 'main only catches ValueError, not KeyError: no match. main is discarded too.', x: 1 }, { f: -1, t: 'Uncaught. The interpreter prints a traceback and exits.', o: "KeyError: 'missing'", x: 1, end: 1 });
    return e;
  }
  const un0 = () => ({ kind: 'value', i: -1 });
  function unSVG(u) {
    const ev = unwind(u.kind), cur = ev[u.i], f = cur ? cur.f : 3; let s = '';
    FR.forEach((fr, i) => {
      const y = 14 + i * 76, past = cur && cur.x && i > f && f >= 0 || (cur && cur.end), on = cur && i === f;
      s += `<rect x="16" y="${y}" width="330" height="64" rx="11" fill="${on ? (cur.x ? 'color-mix(in srgb,var(--bad) 14%,var(--panel))' : 'var(--accent-soft)') : 'var(--panel)'}" stroke="${on ? (cur.x ? BAD : ACC) : 'var(--line)'}" stroke-width="${on ? 3 : 1.5}" ${past ? 'stroke-dasharray="6 4" opacity=".5"' : ''}/><text class="lkz-b" x="30" y="${y + 20}" style="${past ? 'opacity:.5' : ''}">${fr[0]}()</text><text class="lkz-m" x="30" y="${y + 38}" style="font-size:11px">${esc(fr[1])}</text><text class="lkz-m" x="30" y="${y + 54}" style="font-size:11px">${esc(fr[2])}</text>`;
      if (on && cur.x) s += `<circle cx="330" cy="${y + 20}" r="9" fill="${BAD}" class="lkz-pulse" style="transform-origin:330px ${y + 20}px"/>`;
    });
    s += `<text class="lkz-s" x="16" y="${14 + 4 * 76 + 4}">call stack: main at the top, leaf at the bottom</text>`;
    s += `<rect x="372" y="14" width="288" height="190" rx="11" fill="var(--code-bg)"/><text class="lkz-s" x="386" y="34" style="fill:#7d8290">stdout</text>`;
    ev.slice(0, u.i + 1).filter(e => e.o).forEach((e, k) => s += `<text class="lkz-m" x="386" y="${58 + k * 22}" style="fill:${e.end ? '#ff8a80' : '#e6e3da'}">${esc(e.o)}</text>`);
    s += `<rect class="lkz-card" x="372" y="214" width="288" height="86" rx="11"/><text class="lkz-s" x="386" y="234">WHAT HAPPENS</text>`;
    const words = (cur ? cur.t : 'Pick an outcome and press Step.').split(' '); let line = '', yy = 254; words.forEach(wd => { if ((line + wd).length > 40) { s += `<text class="lkz-t" x="386" y="${yy}">${esc(line)}</text>`; yy += 16; line = ''; } line += wd + ' '; }); s += `<text class="lkz-t" x="386" y="${yy}">${esc(line)}</text>`;
    return SVG(680, 330, s);
  }

  const rate = e => e >= -0.05 ? 'every call' : '1 in ' + Math.round(10 ** -e).toLocaleString('en-US');
  // ---------- 3. cost model (illustrative) ----------
  const CM = [['Error codes', p => 1 + 5 * p, ACC, 'a check on every call; cheap to propagate'], ['Table-based unwinding', p => 0.02 + 3000 * p, BAD, 'nothing on the happy path; a throw is slow'], ['setjmp/longjmp style', p => 4 + 200 * p, ON, 'setup at every try; a throw is a jump']];
  function costSVG(e10) {
    const X0 = 70, W = 580, Y1 = 250, H = 200; let s = '';
    const px = e => X0 + (e + 6) / 6 * W, py = v => Y1 - (Math.log10(Math.max(v, 0.01)) + 2) / 6 * H;
    for (let k = -2; k <= 4; k++) s += `<line x1="${X0}" x2="${X0 + W}" y1="${py(10 ** k)}" y2="${py(10 ** k)}" stroke="var(--line)"/><text class="lkz-s" x="${X0 - 8}" y="${py(10 ** k) + 4}" text-anchor="end">${k < 0 ? 10 ** k : k < 3 ? 10 ** k : k === 3 ? '1k' : '10k'}</text>`;
    for (let k = -6; k <= 0; k += 2) s += `<text class="lkz-s" x="${px(k)}" y="${Y1 + 16}" text-anchor="middle">1e${k}</text>`;
    CM.forEach(([n, f, c]) => { let pts = ''; for (let e = -6; e <= 0.001; e += 0.1) pts += `${px(e).toFixed(1)},${py(f(10 ** e)).toFixed(1)} `; s += `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="3"/>`; });
    s += `<line x1="${px(e10)}" x2="${px(e10)}" y1="${Y1 - H - 6}" y2="${Y1}" stroke="var(--ink)" stroke-dasharray="4 3"/>`;
    s += `<text class="lkz-s" x="${X0}" y="26">average cost per call, illustrative ns (log scale)</text><text class="lkz-s" x="${X0 + W}" y="${Y1 + 34}" text-anchor="end">how often a call fails (log scale) →</text>`;
    CM.forEach(([n, f, c, d], i) => s += `<rect x="${X0 + i * 195}" y="${Y1 + 44}" width="12" height="12" rx="3" fill="${c}"/><text class="lkz-s" x="${X0 + i * 195 + 17}" y="${Y1 + 55}">${n}</text>`);
    return SVG(680, 330, s);
  }

  // ---------- 4. checked vs unchecked ----------
  const JX = [['Throwable', null, 0], ['Exception', 'Throwable', 1], ['IOException', 'Exception', 2], ['FileNotFoundException', 'IOException', 3], ['RuntimeException', 'Exception', 2], ['IllegalArgumentException', 'RuntimeException', 3], ['NullPointerException', 'RuntimeException', 3], ['Error', 'Throwable', 1], ['OutOfMemoryError', 'Error', 2]];
  const isUnchecked = n => { while (n) { if (n === 'RuntimeException' || n === 'Error') return true; n = (JX.find(x => x[0] === n) || [])[1]; } return false; };
  const jx0 = () => ({ cls: 'IOException', h: 'none' });
  function jxScene(api) {
    const st = api.st, j = st.jx;
    const draw = () => {
      const unc = isUnchecked(j.cls), ok = unc || j.h !== 'none';
      api.stage.innerHTML = `<div class="lkz-wrap"><div class="lkz-lab">Exception hierarchy (Java): click a class to throw it</div><div>${JX.map(([n, p, d]) => `<button class="lkz-chipb ${j.cls === n ? 'on' : ''}" data-c="${n}" style="margin-left:${d * 14}px;display:block">${n} <span style="font-weight:500;color:var(--ink2)">${isUnchecked(n) ? 'unchecked' : 'checked'}</span></button>`).join('')}</div>
        <div class="lkz-lab">javac says</div><div class="lkz-out">${ok ? `<span class="g"><b>compiles</b></span>${unc && j.h === 'none' ? '\n<span class="d">unchecked: no declaration needed. The caller may never know.</span>' : ''}` : `<span class="e">A.java:3: error: unreported exception ${j.cls}; must be caught or declared to be thrown</span>\n<span class="d">1 error</span>`}</div></div>`;
      api.refresh();
    };
    const o = api.overlay(`<div class="lkz-seg">${[['none', 'no handling'], ['throws', 'declare throws'], ['catch', 'try / catch']].map(([k, v]) => `<button class="${j.h === k ? 'on' : ''}" data-h="${k}">${v}</button>`).join('')}</div>`, 'bottom');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { j.h = b.dataset.h; o.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw(); } });
    api.stage.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { j.cls = b.dataset.c; draw(); } });
    draw();
  }

  // ---------- 5. pitfalls ----------
  const PZ = [
    { t: 'finally vs return', code: 'def f():\n    try:\n        return 1\n    finally:\n        return 2\n\nprint(f())', o: ['1', '2', 'SyntaxError'], a: 1, out: '2', why: 'The finally block always runs last, and its return replaces the earlier one. The same is true in Java and JavaScript. Never return from finally.' },
    { t: 'swallowed exception', code: 'def total_ratio(xs):\n    total = 0\n    for x in xs:\n        try:\n            total += 100 // x\n        except Exception:\n            pass\n    return total\n\nprint(total_ratio([5, 0, 20]))', o: ['25', 'ZeroDivisionError', '120'], a: 0, out: '25', why: 'The ZeroDivisionError was silently thrown away. The program printed a plausible, wrong answer and no log line.' },
    { t: 'cleanup fails too', code: 'def h():\n    try:\n        raise ValueError("original")\n    finally:\n        raise RuntimeError("cleanup failed")\n\ntry:\n    h()\nexcept Exception as e:\n    print(type(e).__name__)', o: ['ValueError', 'RuntimeError', 'both at once'], a: 1, out: 'RuntimeError', why: 'The second exception replaces the first (Python keeps the first as e.__context__ and shows both in a traceback). Mind what your cleanup code can throw.' },
  ];
  function pzScene(api) {
    const st = api.st, p = st.pz;
    const draw = () => {
      const z = PZ[p.i];
      api.stage.innerHTML = `<div class="lkz-wrap"><div class="lkz-lab">Predict the output of this Python program (run for real with python3 3.12)</div><div class="lkz-pz">${esc(z.code)}</div>${z.o.map((o, k) => `<button class="lkz-opt ${p.done[p.i] != null ? (k === z.a ? 'right' : k === p.done[p.i] ? 'wrong' : '') : ''}" data-k="${k}">${esc(o)}</button>`).join('')}${p.done[p.i] != null ? `<div class="lkz-out"><span class="g"><b>Real output: ${esc(z.out)}</b></span>\n${esc(z.why)}</div>` : ''}</div>`;
      api.refresh();
    };
    const o = api.overlay(`<div class="lkz-seg">${PZ.map((z, k) => `<button class="${p.i === k ? 'on' : ''}" data-i="${k}">${z.t}</button>`).join('')}</div>`, 'top');
    o.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { p.i = +b.dataset.i; o.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw(); } });
    api.stage.addEventListener('click', e => { const b = e.target.closest('.lkz-opt'); if (b && p.done[p.i] == null) { p.done[p.i] = +b.dataset.k; draw(); } });
    draw();
  }

  // ---------- 6. when does cleanup run ----------
  const CL = {
    py: { n: 'Python with', lines: ['try:', '    with Res("A") as a, Res("B") as b:', '        body()', 'except RuntimeError as e:', '    print("caught", e)'], at: { oA: 1, oB: 1, body: 2, cB: 1, cA: 1, caught: 4 }, real: 1, how: 'The with statement calls __exit__ when the block ends, normally or by exception.' },
    java: { n: 'Java try-with-resources', lines: ['try (Res a = new Res("A");', '     Res b = new Res("B")) {', '    body();', '} catch (RuntimeException e) {', '    System.out.println("caught " + e);', '}'], at: { oA: 0, oB: 1, body: 2, cB: 3, cA: 3, caught: 4 }, real: 1, how: 'Resources are closed in reverse order before the catch block runs.' },
    go: { n: 'Go defer', lines: ['a, err := open("A"); if err != nil { return err }', 'defer a.Close()', 'b, err := open("B"); if err != nil { return err }', 'defer b.Close()', 'body()   // may return an error', '}   // deferred calls run here, last in first out'], at: { oA: 0, oB: 2, body: 4, cB: 5, cA: 5, caught: 5 }, real: 1, how: 'defer runs when the surrounding function returns, not at the end of a block.' },
    rs: { n: 'Rust Drop', lines: ['let a = Res::open("A")?;', 'let b = Res::open("B")?;', 'body()?;', '}   // b dropped first, then a'], at: { oA: 0, oB: 1, body: 2, cB: 3, cA: 3, caught: 3 }, real: 0, how: 'Locals are dropped at scope end in reverse declaration order, including on an early return with ?.' },
  };
  function clEvents(mode) {
    const e = [{ k: 'oA', t: 'open A', a: 'A', s: 'open' }];
    if (mode === 'open') { e.push({ k: 'oB', t: 'open B FAILS', b: 'B', s: 'fail' }, { k: 'cA', t: 'close A (only A was acquired)', a: 'A', s: 'closed' }, { k: 'caught', t: 'caught: open B' }); }
    else { e.push({ k: 'oB', t: 'open B', a: 'B', s: 'open' }, { k: 'body', t: mode === 'body' ? 'body RAISES' : 'body runs', b: mode === 'body' ? 'x' : null }, { k: 'cB', t: 'close B', a: 'B', s: 'closed' }, { k: 'cA', t: 'close A', a: 'A', s: 'closed' }); if (mode === 'body') e.push({ k: 'caught', t: 'caught: body' }); }
    return e;
  }
  const cl0 = () => ({ l: 'py', mode: 'none', i: -1 });
  function clSVG(c) {
    const ev = clEvents(c.mode), res = { A: 'idle', B: 'idle' }; let s = '';
    ev.slice(0, c.i + 1).forEach(e => { if (e.k === 'oA') res.A = 'open'; if (e.k === 'oB') res.B = e.s === 'fail' ? 'fail' : 'open'; if (e.k === 'cB') res.B = 'closed'; if (e.k === 'cA') res.A = 'closed'; });
    const col = { idle: ['var(--panel2)', 'var(--line)'], open: ['var(--accent-soft)', ACC], closed: ['var(--panel2)', 'var(--ink3)'], fail: ['color-mix(in srgb,var(--bad) 14%,var(--panel))', BAD] };
    ['A', 'B'].forEach((r, i) => { const x = 40 + i * 150, [f, st] = col[res[r]]; s += `<rect x="${x}" y="30" width="120" height="86" rx="12" fill="${f}" stroke="${st}" stroke-width="3" ${res[r] === 'idle' ? 'stroke-dasharray="6 4"' : ''}/><text class="lkz-b" x="${x + 60}" y="68" text-anchor="middle">Resource ${r}</text><text class="lkz-s" x="${x + 60}" y="94" text-anchor="middle" style="fill:${res[r] === 'fail' ? 'var(--bad)' : 'var(--ink2)'}">${{ idle: 'not opened', open: 'OPEN', closed: 'closed', fail: 'open failed' }[res[r]]}</text>`; });
    s += `<text class="lkz-s" x="360" y="48">EVENT LOG</text>`;
    ev.slice(0, c.i + 1).forEach((e, k) => s += `<text class="lkz-m" x="360" y="${72 + k * 22}" style="fill:${/FAILS|RAISES/.test(e.t) ? 'var(--bad)' : 'var(--ink)'}">${k + 1}. ${e.t}</text>`);
    s += `<text class="lkz-t" x="340" y="${Math.max(200, 100 + ev.length * 22)}" text-anchor="middle">${esc(CL[c.l].how)}</text>`;
    return SVG(680, 260, s);
  }

  // ---------- 7. effects ----------
  const EF = { add: [], parse: ['throws'], readFile: ['io', 'throws'], log: ['io'], fetch: ['io', 'async', 'throws'] };
  const ef0 = () => ({ callee: 'readFile', has: { throws: false, io: false, async: false }, catchIt: false });
  function efScene(api) {
    const st = api.st, e = st.ef;
    const draw = () => {
      const eff = EF[e.callee].filter(x => !(e.catchIt && x === 'throws')), miss = eff.filter(x => !e.has[x]);
      api.stage.innerHTML = `<div class="lkz-wrap"><div class="lkz-lab">1. Pick the function you call</div><div>${Object.entries(EF).map(([n, fx]) => `<button class="lkz-chipb ${e.callee === n ? 'on' : ''}" data-f="${n}">${n}() <span style="font-weight:500;color:var(--ink2)">{${fx.join(', ')}}</span></button>`).join('')}</div>
        <div class="lkz-lab">2. Effects your own function declares</div><div>${['throws', 'io', 'async'].map(x => `<button class="lkz-chipb ${e.has[x] ? 'on' : ''}" data-e="${x}">${x}</button>`).join('')}<button class="lkz-chipb ${e.catchIt ? 'on' : ''}" data-c="1">wrap the call in try/catch</button></div>
        <div class="lkz-lab">Effect checker says</div><div class="lkz-out">${miss.length ? `<span class="e"><b>error</b>: <b>${e.callee}</b> has effect${miss.length > 1 ? 's' : ''} {${miss.join(', ')}} that your function does not declare${miss.includes('throws') ? '\n(Java: unreported exception; add "throws" or catch it)' : ''}${miss.includes('async') ? '\n(like the colour of functions: only async functions may await it)' : ''}</span>` : `<span class="g"><b>OK</b>: every effect of ${e.callee}() is declared or handled.</span>`}</div></div>`;
      api.refresh();
    };
    api.stage.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.f) e.callee = b.dataset.f; else if (b.dataset.e) e.has[b.dataset.e] = !e.has[b.dataset.e]; else e.catchIt = !e.catchIt; draw(); });
    draw();
  }

  Course.register({
    id: 'errors',
    state: () => ({ w: { l: 'py', inp: 'missing' }, un: un0(), p: -3, jx: jx0(), pz: { i: 0, done: {} }, cl: cl0(), ef: ef0() }),
    steps: [
      {
        title: 'Four ways to fail', tag: 'Play',
        body: `<p>Every language needs a way to say <b>"that did not work"</b>. The same file-summing function, written with <b>error codes</b> (C), <b>exceptions</b> (Python), <b>error values</b> (Go) and <b>Result</b> (Rust).</p>
               <p>Pick a language and an input; the highlighted lines are the path the code takes.</p>`,
        note: ['Honest note', 'C, Python and Go were compiled and run for real. rustc is not installed here, so the Rust code and its output are hand-written (carefully) and labelled.'],
        scene: waysScene,
        code: st => ({ title: LANGS[st.w.l].n, lines: LANGS[st.w.l].lines.map(hlc), hl: LANGS[st.w.l].hl[st.w.inp] }),
        panel: st => ({ title: 'Outcome', rows: [{ k: 'Language', v: LANGS[st.w.l].n.split(' ')[0] }, { k: 'Input', v: INP[st.w.inp][0] }, { k: 'Result', sub: st.w.l === 'rs' ? 'hand-written' : 'real run', v: st.w.inp === 'ok' ? 'sum=58' : 'error', hl: st.w.inp !== 'ok' }], foot: LANGS[st.w.l].note + ' Option types (Rust Option, Haskell Maybe/Either) follow the same idea as Result.' }),
      },
      {
        title: 'How exceptions unwind', tag: 'Play',
        body: `<p>When code raises an exception, the runtime <b>unwinds</b> the call stack: it discards frames one by one, running each <code>finally</code> block, until some frame has a matching handler.</p>
               <p>Choose what leaf raises and press <b>Step</b>. A <code>KeyError</code> is not caught, so it escapes the program.</p>`,
        note: ['Real output', 'The stdout lines here match what the Python program in the code panel prints (checked by running it with Python 3.12 for each outcome).'],
        scene(api) {
          const st = api.st, u = st.un, draw = () => { api.svg(unSVG(u)); api.refresh(); };
          const o = api.overlay(`<div class="lkz-seg">${[['value', 'raise ValueError'], ['key', 'raise KeyError'], ['ok', 'no error']].map(([k, v]) => `<button class="${u.kind === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div><button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="all">Run all</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const n = unwind(u.kind).length;
            if (b.dataset.k) { u.kind = b.dataset.k; u.i = -1; o.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); } else if (b.dataset.a === 's') u.i = Math.min(n - 1, u.i + 1); else if (b.dataset.a === 'all') u.i = n - 1; else u.i = -1; draw(); });
          draw();
        },
        code: st => { const f = st.un.i >= 0 ? unwind(st.un.kind)[st.un.i].f : -1; return { title: 'Python, run for real', lines: ['def leaf(kind):', '    if kind == "ok": return "fine"', '    print("leaf: raising")', '    raise ValueError("bad")  # or KeyError', 'def parse(kind):', '    try: leaf(kind)', '    finally: print("parse: finally")', 'def load(kind):', '    try: parse(kind)', '    finally: print("load: finally")', 'def main(kind):', '    try: load(kind); print("main: ok")', '    except ValueError: print("main: caught ValueError")', '    print("main: done")'].map(hlc), hl: f === 3 ? [2, 3] : f === 2 ? [5, 6] : f === 1 ? [8, 9] : f === 0 ? [11, 12, 13] : [] }; },
        panel: st => { const ev = unwind(st.un.kind), c = ev[st.un.i]; return { title: 'Unwinder', rows: [{ k: 'Current frame', v: c ? (c.f >= 0 ? FR[c.f][0] : 'none') : '-' }, { k: 'Finally blocks run', v: ev.slice(0, st.un.i + 1).filter(e => /finally/.test(e.o || '')).length }, { k: 'Exception state', v: c ? (c.end ? 'uncaught' : c.x ? 'in flight' : 'handled / none') : '-', hl: !!(c && c.end) }], foot: 'Cleanup runs innermost first, exactly the reverse of the order the calls were made.' }; },
      },
      {
        title: 'What failure costs', tag: 'Play',
        body: `<p>How much does each style cost? <b>Error codes</b> pay a small check on every call. <b>Table-based exceptions</b> (the usual choice for C++ on Linux) add nothing to the happy path, but a throw must search unwind tables and is far slower. <b>setjmp/longjmp</b> style pays at every <code>try</code>.</p>
               <p>Slide the failure rate and watch which is cheapest.</p>`,
        note: ['Illustrative', 'The numbers are made up to show the shape of the trade-off: exceptions are cheap when rare and expensive when common. Rust panics also unwind with similar tables, but ordinary Rust errors use Result (a plain return); <code>panic = "abort"</code> skips unwinding.'],
        scene(api) {
          const st = api.st, draw = () => { api.svg(costSVG(st.p)); api.refresh(); };
          const o = api.overlay(`<label class="lkz-sl">failure rate <input type="range" min="-6" max="0" step="0.1" value="${st.p}"><span>${rate(st.p)}</span></label>`, 'bottom');
          o.querySelector('input').addEventListener('input', e => { st.p = +e.target.value; o.querySelector('span').textContent = rate(st.p); draw(); });
          draw();
        },
        code: () => ({ title: 'Three mechanisms', lines: [C('// error codes: a branch after each call'), 'if (rc != 0) return rc;', '', C('// table-based: no code on the happy path;'), C('// throw looks up unwind tables per frame'), '', C('// setjmp/longjmp: save registers at try,'), C('// restore them to "throw"'), 'if (setjmp(buf) == 0) { /* try */ }'], hl: [] }),
        panel: st => { const p = 10 ** st.p, v = CM.map(([n, f]) => [n, f(p)]), best = v.reduce((a, b) => b[1] < a[1] ? b : a); return { title: 'At this failure rate', rows: v.map(([n, c]) => ({ k: n, sub: 'illustrative ns/call', v: c < 10 ? c.toFixed(2) : Math.round(c), hl: n === best[0] })), foot: 'Cheapest here: ' + best[0] + '. Real costs depend on compiler, depth and hardware; measure.' }; },
      },
      {
        title: 'Checked vs unchecked', tag: 'Play',
        body: `<p>Java split exceptions in two. <b>Checked</b> exceptions (like <code>IOException</code>) must be caught or declared with <code>throws</code>, or the code does not compile. <b>Unchecked</b> ones (<code>RuntimeException</code>, <code>Error</code> and subclasses) need no declaration.</p>
               <p>Pick a class and a handling style. The javac message is the real one.</p>`,
        note: ['The debate', 'Checked exceptions make failure part of the signature. Critics say they clutter signatures and compose badly with lambdas; C# and Kotlin chose not to have them. The debate is still open.'],
        scene: jxScene,
        code: st => ({ title: 'Java', lines: [`${K('static void')} risky()${st.jx.h === 'throws' ? ` ${K('throws')} ${st.jx.cls}` : ''} {`, `    ${K('throw new')} ${st.jx.cls}(${S('"boom"')});`, '}', `${K('static void')} caller() {`, st.jx.h === 'catch' ? `    ${K('try')} { risky(); } ${K('catch')} (${st.jx.cls} e) {}` : '    risky();', '}'], hl: [4] }),
        panel: st => ({ title: st.jx.cls, rows: [{ k: 'Kind', v: isUnchecked(st.jx.cls) ? 'unchecked' : 'checked', hl: !isUnchecked(st.jx.cls) }, { k: 'Handling', v: { none: 'none', throws: 'throws', catch: 'try/catch' }[st.jx.h] }, { k: 'Compiles?', v: isUnchecked(st.jx.cls) || st.jx.h !== 'none' ? 'yes' : 'no' }], foot: 'Checked = descends from Throwable but not from RuntimeException or Error.' }),
      },
      {
        title: 'Pitfalls', tag: 'Play',
        body: `<p>Error handling bugs hide well. Predict the output of three small Python programs, then see what really happened (every answer was produced by running the code).</p>
               <p>Swallowed exceptions, <code>finally</code> clobbering results, and cleanup code that itself fails are classics.</p>`,
        note: ['Rule of thumb', 'Catch the narrowest exception you can handle, never <code>except: pass</code>, never <code>return</code> from <code>finally</code>, and keep cleanup code boring.'],
        scene: pzScene,
        panel: st => ({ title: 'Your predictions', rows: PZ.map((z, k) => ({ k: z.t, v: st.pz.done[k] == null ? '?' : st.pz.done[k] === z.a ? 'right' : 'wrong', hl: st.pz.done[k] != null && st.pz.done[k] !== z.a })), foot: 'Resource leaks are the fourth classic: an exception skips the close() call. The next step shows the fix.' }),
      },
      {
        title: 'When does cleanup run?', tag: 'Play',
        body: `<p>Exceptions skip code, so languages added <b>scoped cleanup</b>: Python <code>with</code>, Java <b>try-with-resources</b>, Go <code>defer</code>, and Rust <b>Drop</b> (also C++ destructors, RAII).</p>
               <p>Choose a language and where it fails, then step through when each resource is closed.</p>`,
        note: ['Real output', 'The Python, Java and Go event orders were checked by running real programs with all three failure modes. The Rust one follows its documented drop rules but was not run.'],
        scene(api) {
          const st = api.st, c = st.cl, draw = () => { api.svg(clSVG(c)); api.refresh(); };
          const o = api.overlay(`<div class="lkz-seg">${Object.entries(CL).map(([k, v]) => `<button class="${c.l === k ? 'on' : ''}" data-l="${k}">${v.n}</button>`).join('')}</div><div class="lkz-seg">${[['none', 'no failure'], ['open', 'open B fails'], ['body', 'body fails']].map(([k, v]) => `<button class="${c.mode === k ? 'on' : ''}" data-m="${k}">${v}</button>`).join('')}</div><button class="sbtn pri" data-a="s">Step</button><button class="sbtn" data-a="r">Reset</button>`, 'bottom');
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const n = clEvents(c.mode).length;
            if (b.dataset.l) { c.l = b.dataset.l; o.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('on', x === b)); } else if (b.dataset.m) { c.mode = b.dataset.m; c.i = -1; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); } else if (b.dataset.a === 's') c.i = Math.min(n - 1, c.i + 1); else c.i = -1; draw(); });
          draw();
        },
        code: st => { const L = CL[st.cl.l], ev = clEvents(st.cl.mode)[st.cl.i]; return { title: L.n + (L.real ? '' : ' (not run)'), lines: L.lines.map(hlc), hl: ev ? [L.at[ev.k]] : [] }; },
        panel: st => ({ title: 'Rules', rows: [{ k: 'Order', v: 'reverse' }, { k: 'Runs on exception', v: 'yes', hl: true }, { k: 'Scope', v: st.cl.l === 'go' ? 'function' : 'block' }], foot: 'Resources are released in the reverse of the order they were acquired, whether the block exits normally or by failure.' }),
      },
      {
        title: 'Effect systems, and why Go chose errors', tag: 'Deep dive',
        body: `<p>Java's <code>throws</code> is a tiny <b>effect system</b>: a signature lists what a function may do besides return a value. Research languages generalise this to I/O, async, state. Try it: a caller may only call what its own effects cover.</p>
               <p>Go went the other way: the Go FAQ argues, roughly, that exceptions tie error handling to control flow and push people to treat ordinary failures (like a missing file) as exceptional, so Go returns errors as values and keeps <code>panic</code> for truly exceptional conditions.</p>`,
        note: ['Connect', 'The <b>async</b> effect is the "colour of functions" problem you will meet in the <a href="#/concurrency">Concurrency lesson</a>.'],
        scene: efScene,
        code: () => ({ title: 'Effects in real languages', lines: [C('// Java: exceptions are tracked in the signature'), 'void read() throws IOException', '', C('// Rust: failure is in the return type'), 'fn read() -> Result<String, io::Error>', '', C('// Haskell: I/O is in the type'), 'readFile :: FilePath -> IO String'], hl: [] }),
        panel: st => ({ title: 'Idea', rows: [{ k: 'Java', sub: 'throws', v: 'exceptions' }, { k: 'Rust / Go', sub: 'return value', v: 'errors' }, { k: 'Haskell', sub: 'IO type', v: 'I/O' }, { k: 'Koka, OCaml 5', sub: 'effect handlers', v: 'general' }], foot: 'A function with fewer effects is easier to reason about, test and reorder.' }),
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Check your understanding of failure handling.</p>`,
        scene(api) { api.svg(unSVG(Object.assign(un0(), { i: 3 }))); },
        quiz: [
          { q: 'In Python, <code>try: return 1 / finally: return 2</code> returns...', o: ['1', '2', 'raises', 'None'], a: 1, why: 'The finally block runs last and its return wins.' },
          { q: 'Why are table-based exceptions called "zero cost"?', o: ['A throw is free', 'The happy path adds no instructions; throwing is expensive', 'They never unwind', 'They need no tables'], a: 1, why: 'The cost moves from the normal path to the rare throw.' },
          { q: 'Which is checked in Java?', o: ['NullPointerException', 'IllegalArgumentException', 'IOException', 'OutOfMemoryError'], a: 2, why: 'IOException extends Exception but not RuntimeException, so callers must handle or declare it.' },
        ],
      },
    ],
  });
})();
