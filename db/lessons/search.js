// Databases course · Full-Text Search & Inverted Indexes
(() => {
  // ---- shared helpers for the newer Databases lessons (guarded copy in each file) ----
  window.DBB = window.DBB || (() => {
    if (!document.getElementById('dbb-css')) {
      const css = document.createElement('style'); css.id = 'dbb-css';
      css.textContent = `svg .bb-t{fill:var(--ink);font:600 12px var(--sans)} svg .bb-b{fill:var(--ink);font:800 13.5px var(--sans)} svg .bb-h{fill:var(--ink);font:800 17px var(--sans)}
      svg .bb-s{fill:var(--ink2);font:600 11px var(--mono)} svg .bb-m{fill:var(--ink);font:700 11.5px var(--mono)} svg .bb-w{fill:#fff;font:700 11.5px var(--mono)} svg .bb-wb{fill:#fff;font:800 13px var(--sans)}
      svg .bb-a{fill:var(--accent);font:800 12px var(--sans)} svg .bb-o{fill:var(--on);font:800 12px var(--sans)} svg .bb-x{fill:var(--bad);font:800 12px var(--sans)} svg .bb-g{fill:#3fa34d;font:800 12px var(--sans)}
      svg .bb-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .bb-r.alt{fill:var(--panel2)} svg .bb-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
      svg .bb-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .bb-r.full{fill:var(--accent);stroke:var(--accent)} svg .bb-r.hot{fill:var(--on);stroke:var(--on)}
      svg .bb-r.bad{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2} svg .bb-r.badf{fill:var(--bad);stroke:var(--bad)}
      svg .bb-r.ok{fill:color-mix(in srgb,#3fa34d 16%,var(--panel));stroke:#3fa34d;stroke-width:2} svg .bb-r.okf{fill:#3fa34d;stroke:#3fa34d}
      svg .bb-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .bb-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4} svg .bb-r.mute{fill:color-mix(in srgb,var(--ink3) 35%,var(--panel));stroke:none}
      svg .bb-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .bb-l.acc{stroke:var(--accent);stroke-width:2.5} svg .bb-l.on{stroke:var(--on);stroke-width:3} svg .bb-l.bad{stroke:var(--bad);stroke-width:2.5} svg .bb-l.thin{stroke-width:1;stroke:var(--line)} svg .bb-l.dash{stroke-dasharray:5 4}
      svg .bb-l.flow{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:bb-flow .5s linear infinite} @keyframes bb-flow{to{stroke-dashoffset:-14}}
      svg [data-id]{cursor:pointer} svg g[data-id]:hover>.bb-r{stroke:var(--accent);stroke-width:2.5}
      svg .bb-pop{animation:bb-pop .45s cubic-bezier(.2,1.6,.4,1)} @keyframes bb-pop{from{transform:translateY(-8px);opacity:.3}}
      svg .bb-blink{animation:bb-blink 1.1s infinite} @keyframes bb-blink{50%{opacity:.35}}
      .bb-in{font:600 14px var(--mono);border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 12px;width:min(420px,100%);outline:none}
      .bb-in:focus{border-color:var(--accent)} .sbtn.bb-chip{font:700 12px var(--mono);padding:5px 9px} .sbtn.bb-sel{background:var(--accent);border-color:var(--accent);color:#fff}
      .slider.bb-sl input{width:130px} .slider.bb-sl b{min-width:44px;display:inline-block;text-align:right}`;
      document.head.appendChild(css);
    }
    const D = {};
    D.SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="bb-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="bb-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="bb-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker>
      <marker id="bb-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
    D.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    D.R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="bb-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    D.T = (x, y, s, c = 'bb-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    D.L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="bb-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    D.K = s => `<span class="k">${s}</span>`; D.C = s => `<span class="c">${s}</span>`; D.N = s => `<span class="n">${s}</span>`; D.S = s => `<span class="s">${s}</span>`;
    D.sql = line => D.esc(line).replace(/(--.*)$/, '<span class="c">$1</span>').replace(/('[^']*')/g, '<span class="s">$1</span>')
      .replace(/\b(SELECT|FROM|WHERE|AND|OR|NOT|IN|EXISTS|ORDER BY|GROUP BY|HAVING|JOIN|LEFT JOIN|ON|AS|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|ALTER|TABLE|ADD|COLUMN|INDEX|CONCURRENTLY|STATISTICS|EXTENSION|PRIMARY KEY|REFERENCES|BEGIN|COMMIT|ROLLBACK|LIMIT|DESC|ASC|COUNT|EXPLAIN|ANALYZE|VACUUM|USING|WITH|BETWEEN|LIKE|NULL|DEFAULT|INTEGER|TEXT|BIGINT|SHOW)\b/g, '<span class="k">$1</span>');
    D.wrap = (s, n) => { const out = []; let ln = ''; String(s).split(' ').forEach(w => { if (ln && (ln + w).length > n) { out.push(ln.trim()); ln = ''; } ln += w + ' '; }); if (ln.trim()) out.push(ln.trim()); return out; };
    D.para = (x, y, s, n, c = 'bb-t', lh = 16, a = 'start') => D.wrap(s, n).map((l, i) => D.T(x, y + i * lh, D.esc(l), c, a)).join('');
    D.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    D.num = n => Math.round(n).toLocaleString('en');
    D.big = n => n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : D.num(n);
    D.btns = (list, cur, attr) => list.map(([v, label]) => `<button class="sbtn bb-chip ${String(v) === String(cur) ? 'bb-sel' : ''}" data-${attr}="${v}">${label}</button>`).join('');
    D.selBtn = (o, attr, v) => o.querySelectorAll(`[data-${attr}]`).forEach(b => b.classList.toggle('bb-sel', b.dataset[attr] === String(v)));
    return D;
  })();
  const D = window.DBB, { SVG, R, T, L, K, C, N } = D;
  // Porter (1980) stemmer, after Martin Porter's reference JavaScript port
  const porter = (() => {
    const s2 = { ational: 'ate', tional: 'tion', enci: 'ence', anci: 'ance', izer: 'ize', bli: 'ble', alli: 'al', entli: 'ent', eli: 'e', ousli: 'ous', ization: 'ize', ation: 'ate', ator: 'ate', alism: 'al', iveness: 'ive', fulness: 'ful', ousness: 'ous', aliti: 'al', iviti: 'ive', biliti: 'ble', logi: 'log' };
    const s3 = { icate: 'ic', ative: '', alize: 'al', iciti: 'ic', ical: 'ic', ful: '', ness: '' };
    const c = '[^aeiou]', v = '[aeiouy]', CC = c + '[^aeiouy]*', VV = v + '[aeiou]*';
    const mgr0 = new RegExp('^(' + CC + ')?' + VV + CC), meq1 = new RegExp('^(' + CC + ')?' + VV + CC + '(' + VV + ')?$'), mgr1 = new RegExp('^(' + CC + ')?' + VV + CC + VV + CC), sv = new RegExp('^(' + CC + ')?' + v);
    const cvc = new RegExp('^' + CC + v + '[^aeiouwxy]$');
    return w => {
      if (w.length < 3) return w;
      let fp, stem; const first = w[0];
      if (first === 'y') w = 'Y' + w.slice(1);
      if (/^(.+?)(ss|i)es$/.test(w)) w = w.replace(/^(.+?)(ss|i)es$/, '$1$2'); else if (/^(.+?)([^s])s$/.test(w)) w = w.replace(/^(.+?)([^s])s$/, '$1$2');
      if ((fp = /^(.+?)eed$/.exec(w))) { if (mgr0.test(fp[1])) w = w.slice(0, -1); }
      else if ((fp = /^(.+?)(ed|ing)$/.exec(w))) { stem = fp[1]; if (sv.test(stem)) { w = stem; if (/(at|bl|iz)$/.test(w)) w += 'e'; else if (/([^aeiouylsz])\1$/.test(w)) w = w.slice(0, -1); else if (cvc.test(w)) w += 'e'; } }
      if ((fp = /^(.+?)y$/.exec(w)) && sv.test(fp[1])) w = fp[1] + 'i';
      if ((fp = /^(.+?)(ational|tional|enci|anci|izer|bli|alli|entli|eli|ousli|ization|ation|ator|alism|iveness|fulness|ousness|aliti|iviti|biliti|logi)$/.exec(w)) && mgr0.test(fp[1])) w = fp[1] + s2[fp[2]];
      if ((fp = /^(.+?)(icate|ative|alize|iciti|ical|ful|ness)$/.exec(w)) && mgr0.test(fp[1])) w = fp[1] + s3[fp[2]];
      if ((fp = /^(.+?)(al|ance|ence|er|ic|able|ible|ant|ement|ment|ent|ou|ism|ate|iti|ous|ive|ize)$/.exec(w))) { if (mgr1.test(fp[1])) w = fp[1]; }
      else if ((fp = /^(.+?)(s|t)(ion)$/.exec(w))) { stem = fp[1] + fp[2]; if (mgr1.test(stem)) w = stem; }
      if ((fp = /^(.+?)e$/.exec(w))) { stem = fp[1]; if (mgr1.test(stem) || (meq1.test(stem) && !cvc.test(stem))) w = stem; }
      if (/ll$/.test(w) && mgr1.test(w)) w = w.slice(0, -1);
      if (first === 'y') w = 'y' + w.slice(1);
      return w;
    };
  })();
  // Lucene's default English stop set (EnglishAnalyzer.ENGLISH_STOP_WORDS_SET)
  const STOP = new Set('a an and are as at be but by for if in into is it no not of on or such that the their then there these they this to was will with'.split(' '));
  const DOCS = [
    'Cats are running in the garden',
    'A cat runs faster than a dog',
    'Dogs and cats living together',
    'The education of a young dog',
    'Concatenate strings in Python',
    'Running shoes for fast runners',
    "My dog chased the neighbour's cat up a tree",
    'Garden birds and how to feed them',
    'Cat facts: a cat sleeps, a cat purrs, every cat hunts',
    'A long guide to the garden: planting, watering, pruning, compost, tools, seasons and keeping a lazy dog out of the flower beds',
  ];
  // analyzer: returns every stage so the UI can show it
  function analyze(text, o = { lower: true, poss: true, stop: true, stem: true }) {
    const raw = []; const re = /[A-Za-z0-9']+/g; let m;
    while ((m = re.exec(text))) raw.push(m[0]);
    const toks = raw.map((t, i) => ({ orig: t, t, pos: i + 1, gone: false }));
    if (o.lower) toks.forEach(k => { k.t = k.t.toLowerCase(); });
    if (o.poss) toks.forEach(k => { k.t = k.t.replace(/'s$/i, '').replace(/'/g, ''); });
    const afterPoss = toks.map(k => k.t);
    if (o.stop) toks.forEach(k => { if (STOP.has(k.t.toLowerCase())) k.gone = true; });
    if (o.stem) toks.forEach(k => { if (!k.gone) k.t = porter(k.t.toLowerCase()); });
    return { raw, toks, afterPoss, terms: toks.filter(k => !k.gone) };
  }
  const terms = text => analyze(text).terms;
  function buildIndex(docs) {
    const idx = {}, len = [];
    docs.forEach((d, di) => { const ts = terms(d); len.push(ts.length); ts.forEach(k => { const pl = (idx[k.t] = idx[k.t] || []); let p = pl.find(x => x.doc === di); if (!p) { p = { doc: di, tf: 0, pos: [] }; pl.push(p); } p.tf++; p.pos.push(k.pos); }); });
    return { idx, len, N: docs.length, avg: len.reduce((a, b) => a + b, 0) / Math.max(1, docs.length) };
  }
  const FULL = buildIndex(DOCS);
  // naive substring search, counting character comparisons
  function likeScan(text, pat) {
    const s = text.toLowerCase(), p = pat.toLowerCase(); let cmp = 0, at = -1;
    if (!p) return { cmp, at };
    for (let i = 0; i + p.length <= s.length && at < 0; i++) { let j = 0; while (j < p.length) { cmp++; if (s[i + j] !== p[j]) break; j++; } if (j === p.length) at = i; }
    return { cmp: cmp || s.length, at };
  }
  // boolean merge with event trace
  function boolMerge(A, B, op) {
    const ev = [], out = []; let i = 0, j = 0, cmp = 0;
    const push = (msg, extra = {}) => ev.push({ i, j, out: out.slice(), cmp, msg, ...extra });
    push('Start with both pointers at the head of each posting list.');
    if (op === 'AND') { while (i < A.length && j < B.length) { cmp++; if (A[i] === B[j]) { out.push(A[i]); push(`d${A[i] + 1} = d${B[j] + 1}: in both lists → keep, advance both`, { hit: true }); i++; j++; } else if (A[i] < B[j]) { push(`d${A[i] + 1} < d${B[j] + 1}: advance the left pointer`); i++; } else { push(`d${B[j] + 1} < d${A[i] + 1}: advance the right pointer`); j++; } } }
    else if (op === 'OR') { while (i < A.length || j < B.length) { cmp++; if (j >= B.length || (i < A.length && A[i] < B[j])) { out.push(A[i]); push(`take d${A[i] + 1} from the left`); i++; } else if (i >= A.length || B[j] < A[i]) { out.push(B[j]); push(`take d${B[j] + 1} from the right`); j++; } else { out.push(A[i]); push(`d${A[i] + 1} in both: take it once`, { hit: true }); i++; j++; } } }
    else { while (i < A.length) { cmp++; if (j < B.length && B[j] < A[i]) { push(`d${B[j] + 1} only on the NOT side: skip it`); j++; } else if (j < B.length && B[j] === A[i]) { push(`d${A[i] + 1} is excluded by NOT`, { bad: true }); i++; j++; } else { out.push(A[i]); push(`d${A[i] + 1} not in the right list → keep`, { hit: true }); i++; } } }
    push(`Done: ${out.length} result${out.length === 1 ? '' : 's'} with ${cmp} comparisons.`, { done: true });
    return { ev, out, cmp };
  }
  function parseBool(q) {
    const m = /^\s*(\S+)\s+(AND NOT|AND|OR)\s+(\S+)\s*$/i.exec(q);
    if (!m) return null;
    const a = terms(m[1])[0], b = terms(m[3])[0];
    if (!a || !b) return null;
    return { a: a.t, b: b.t, op: m[2].toUpperCase().replace(/\s+/, ' ') === 'AND NOT' ? 'NOT' : m[2].toUpperCase(), ra: m[1], rb: m[3], opTxt: m[2].toUpperCase() };
  }
  // scoring
  function score(I, q, mode, k1, b) {
    const qt = [...new Set(terms(q).map(k => k.t))], res = [];
    for (let d = 0; d < I.N; d++) {
      const parts = qt.map(t => {
        const pl = I.idx[t] || [], p = pl.find(x => x.doc === d), n = pl.length; if (!p) return { t, s: 0, tf: 0, n };
        const tf = p.tf, dl = I.len[d];
        if (mode === 'tfidf') { const idf = Math.log(I.N / n); return { t, s: tf * idf, tf, n, idf }; }
        const idf = Math.log(1 + (I.N - n + 0.5) / (n + 0.5)), tn = tf * (k1 + 1) / (tf + k1 * (1 - b + b * dl / I.avg));
        return { t, s: idf * tn, tf, n, idf, tn, dl };
      });
      const s = parts.reduce((a, p) => a + p.s, 0);
      if (s > 0) res.push({ d, s, parts });
    }
    return { qt, res: res.sort((x, y) => y.s - x.s) };
  }
  // phrase / proximity matching on positions
  function phrase(I, q, slop) {
    const ts = terms(q).map(k => k.t);
    if (ts.length !== 2) return { ts, docs: [] };
    const A = I.idx[ts[0]] || [], B = I.idx[ts[1]] || [], docs = [];
    A.forEach(pa => { const pb = B.find(x => x.doc === pa.doc); if (!pb) return; let best = null; pa.pos.forEach(x => pb.pos.forEach(y => { const need = Math.abs((y - x) - 1); if (!best || need < best.need) best = { x, y, need }; })); docs.push({ doc: pa.doc, ...best, ok: best.need <= slop }); });
    return { ts, docs };
  }
  // tokens with positions for display
  const docTokens = d => { const out = []; const re = /[A-Za-z0-9']+/g; let m, i = 0; while ((m = re.exec(DOCS[d]))) out.push({ w: m[0], pos: ++i }); return out; };

  // ───────── Step 7: Lucene segments + GIN pending list ─────────
  const SEG0 = () => ({ buf: 0, segs: [{ id: 1, docs: 400, del: 0 }, { id: 2, docs: 150, del: 0 }, { id: 3, docs: 50, del: 0 }], nextId: 4, merges: 0, log: 'Index some documents. They sit in an in-memory buffer until a refresh.' });
  function tieredMerge(S, perTier) {
    // simplified TieredMergePolicy: merge the smallest perTier segments when there are too many of similar size
    let merged = false;
    for (;;) {
      const sorted = S.segs.slice().sort((a, b) => a.docs - b.docs);
      if (sorted.length < perTier) break;
      const group = sorted.slice(0, perTier), mx = group[group.length - 1].docs, mn = group[0].docs;
      if (mx > mn * 4 && S.segs.length < perTier * 2) break;
      const live = group.reduce((a, g) => a + g.docs - g.del, 0);
      S.segs = S.segs.filter(g => !group.includes(g)).concat([{ id: S.nextId++, docs: live, del: 0, fresh: true }]);
      S.merges++; merged = true;
    }
    return merged;
  }
  const hlText = (x, y, text, at, len, cls = 'bb-m', size = 11) => {
    if (at < 0) return T(x, y, D.esc(text), cls, 'start', `style="font-size:${size}px"`);
    return `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px">${D.esc(text.slice(0, at))}<tspan style="fill:var(--on);font-weight:800;text-decoration:underline">${D.esc(text.slice(at, at + len))}</tspan>${D.esc(text.slice(at + len))}</text>`;
  };
  const docsAll = st => st.mine ? DOCS.concat([st.text]) : DOCS;

  Course.register({
    id: 'search',
    state: () => ({ like: 'cat', likeAt: 99, rows: 1e6, text: "The Cats were running to their neighbour's gardens!", an: { lower: true, poss: true, stop: true, stem: true }, mine: false,
      nIdx: 0, bq: 'cat AND dog', bev: 0, rq: 'cat garden', mode: 'bm25', k1: 1.2, b: 0.75, pq: 'lazy dog', slop: 0,
      seg: SEG0(), segMode: 'lucene', gin: { tree: 1000, pend: 0, log: '' }, sq: 'running cats' }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: "Why LIKE '%word%' is slow", tag: 'Concept',
        body: `<p><code>WHERE body LIKE '%cat%'</code> has a wildcard at the front, so a B-tree index can't help: the database must read <b>every row</b> and compare characters one by one. Worse, it matches letters, not words: "edu<b>cat</b>ion" counts.</p>
               <p>Type a word and run the scan.</p>`,
        note: ['A prefix is fine', "<code>LIKE 'cat%'</code> (no leading wildcard) can use a B-tree range scan, just like <code>BETWEEN 'cat' AND 'cau'</code>. It is the leading % that forces a full scan."],
        scene(api) {
          const st = api.st; let tmr = null;
          const draw = () => {
            const pat = st.like.trim();
            let s = T(16, 22, `SELECT * FROM docs WHERE body LIKE '%${D.esc(pat)}%';`, 'bb-m', 'start', 'style="font-size:12.5px"');
            let cmp = 0, hits = 0, fp = 0;
            DOCS.forEach((d, i) => {
              const y = 36 + i * 32, done = i < st.likeAt, cur = i === st.likeAt, r = likeScan(d, pat);
              const word = r.at >= 0 && terms(d).some(k => k.t === porter(pat.toLowerCase())) ;
              if (done) { cmp += r.cmp; if (r.at >= 0) { hits++; if (!word) fp++; } }
              s += R(16, y, 608, 28, cur ? 'on' : done && r.at >= 0 ? (word ? 'ok' : 'bad') : done ? 'alt' : '', 6) + T(26, y + 18, 'd' + (i + 1), 'bb-s', 'start');
              s += hlText(58, y + 18, d.length > 72 ? d.slice(0, 70) + '…' : d, done || cur ? (r.at < 70 ? r.at : -1) : -1, pat.length, 'bb-m', 10.5);
              if (done) s += T(612, y + 18, r.at >= 0 ? (word ? '✓ match' : '✗ not the word') : `${r.cmp} cmp`, r.at >= 0 ? (word ? 'bb-g' : 'bb-x') : 'bb-s', 'end', 'style="font-size:10.5px"');
            });
            const total = st.rows, avg = 120, secs = total * avg / 1e9;
            s += R(16, 366, 608, 56, 'dark', 10) + T(30, 388, `rows read ${Math.min(st.likeAt, 10)} / 10 · char comparisons ${cmp} · ${hits} matched, ${fp} false`, 'bb-w', 'start');
            s += T(30, 408, `at ${D.big(total)} rows × ~120 chars: ~${D.big(total * avg)} comparisons ≈ ${secs < 1 ? (secs * 1000).toFixed(0) + ' ms' : secs.toFixed(1) + ' s'} per query (illustrative, ~1 GB/s)`, 'bb-w', 'start', 'style="font-size:10.5px;opacity:.8"');
            api.svg(SVG(640, 520, s));
          };
          const run = () => { clearInterval(tmr); st.likeAt = 0; draw(); tmr = setInterval(() => { st.likeAt++; draw(); if (st.likeAt >= DOCS.length) { clearInterval(tmr); api.refresh(); } }, 220); };
          const o = api.overlay(`<input class="bb-in" id="fs-like" style="width:150px" value="${D.esc(st.like)}" spellcheck="false"><button class="sbtn pri" data-a="run">▶ Scan</button><label class="slider bb-sl">table rows <input type="range" min="3" max="9" step="0.1" value="${Math.log10(st.rows)}" id="fs-rows"><b id="fs-rv">${D.big(st.rows)}</b></label>`, 'bottom');
          const inp = o.querySelector('#fs-like');
          inp.addEventListener('input', () => { st.like = inp.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 14); st.likeAt = 99; draw(); api.refresh(); });
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
          o.querySelector('[data-a=run]').onclick = run;
          o.querySelector('#fs-rows').addEventListener('input', e => { st.rows = Math.round(Math.pow(10, +e.target.value)); o.querySelector('#fs-rv').textContent = D.big(st.rows); draw(); api.refresh(); });
          api.onLeave(() => clearInterval(tmr));
          draw();
        },
        code: st => ({ title: 'EXPLAIN ANALYZE', lines: [D.sql(`EXPLAIN ANALYZE SELECT * FROM docs WHERE body LIKE '%${st.like}%';`), '', D.esc(`Seq Scan on docs  (cost=0.00..${(st.rows * 0.0275).toFixed(2)} rows=${Math.max(1, Math.round(st.rows * 0.005))} width=120)`), D.esc(`  Filter: (body ~~ '%${st.like}%'::text)`), D.esc(`  Rows Removed by Filter: ${D.num(st.rows * 0.995)}`), '', C('-- a B-tree only helps with a fixed prefix:'), D.sql(`SELECT * FROM docs WHERE body LIKE '${st.like}%';`), C('-- (needs text_pattern_ops or the C collation)'), '', C('-- pg_trgm can index LIKE \'%x%\', but still'), C('-- matches letters, not words')], hl: [2, 3] }),
        panel: st => ({ title: 'Full scan', rows: [{ k: 'Rows read', v: '100%', hl: true }, { k: 'Index usable?', v: 'no (leading %)' }, { k: 'Understands words?', v: 'no' }, { k: 'Ranks results?', v: 'no' }], foot: 'Full-text search fixes all three: an index keyed by words, word-aware matching, and relevance ranking.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'From text to terms', tag: 'Play',
        body: `<p>Before indexing, an <b>analyzer</b> turns text into <b>terms</b>: split into <b>tokens</b>, <b>lowercase</b>, drop <b>stop words</b> ("the", "to") and <b>stem</b> each word to a root, so "running", "runs" and "run" become one term.</p>
               <p>Type your own sentence and toggle each filter.</p>`,
        note: ['The same analyzer twice', 'The query text goes through the exact same analyzer, so a search for "Running" finds documents that said "runs". Mismatched analyzers are a classic bug.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const a = analyze(st.text, st.an);
            const rows = [['tokenize', a.raw.map(t => ({ t }))], ['lowercase', a.raw.map(t => ({ t: st.an.lower ? t.toLowerCase() : t, ch: st.an.lower && t !== t.toLowerCase() }))],
              ["possessive 's", a.afterPoss.map((t, i) => ({ t, ch: st.an.poss && /'/.test(a.raw[i]) }))], ['stop words', a.toks.map((k, i) => ({ t: a.afterPoss[i], gone: k.gone }))], ['stem (Porter)', a.toks.map((k, i) => ({ t: k.t, gone: k.gone, ch: st.an.stem && !k.gone && k.t !== a.afterPoss[i].toLowerCase() }))]];
            const key = ['', 'lower', 'poss', 'stop', 'stem'];
            let s = '';
            rows.forEach(([n, chips], ri) => {
              const y = 14 + ri * 76, off = ri && !st.an[key[ri]];
              s += `<g data-id="f${key[ri] || 'x'}">` + R(16, y, 112, 56, off ? 'ghost' : ri ? 'acc' : 'dark', 8) + T(72, y + 24, n, off ? 'bb-s' : ri ? 'bb-b' : 'bb-wb', 'middle', 'style="font-size:11.5px"') + T(72, y + 42, ri ? (off ? 'off · click' : 'on') : `${a.raw.length} tokens`, ri ? 'bb-s' : 'bb-w', 'middle', 'style="font-size:9.5px"') + '</g>';
              let x = 140, yy = y + 6;
              chips.forEach(c => { const w = Math.max(28, c.t.length * 7.2 + 12); if (x + w > 626) { x = 140; yy += 26; } if (yy > y + 40) return; s += R(x, yy, w, 22, c.gone ? 'ghost' : c.ch ? 'hot' : 'alt', 5) + T(x + w / 2, yy + 15, D.esc(c.t), 'bb-m', 'middle', `style="font-size:11px;${c.gone ? 'text-decoration:line-through;opacity:.5' : ''}"`); x += w + 5; });
              if (ri < 4) s += L(72, y + 57, 72, y + 75, '', 'marker-end="url(#bb-ar)"');
            });
            const fin = a.terms.map(k => k.t);
            s += R(16, 396, 608, 40, 'on', 8) + T(30, 421, 'terms → index:  ' + D.esc(fin.join('  ')), 'bb-m', 'start', 'style="font-size:12px"');
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(`<input class="bb-in" id="fs-text" value="${D.esc(st.text)}" spellcheck="false" style="width:min(520px,100%)">`, 'bottom');
          o.querySelector('#fs-text').addEventListener('input', e => { st.text = e.target.value.slice(0, 120); draw(); api.refresh(); });
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; const k = g.dataset.id.slice(1); if (st.an[k] === undefined) return; st.an[k] = !st.an[k]; draw(); api.refresh(); });
          draw();
        },
        code: st => { const a = analyze(st.text); return { title: 'Same thing in real systems', lines: [C('# Elasticsearch / OpenSearch'), 'POST _analyze', `{ "analyzer": "english", "text": "${D.esc(st.text.slice(0, 60))}" }`, C('# → tokens: ' + D.esc(a.terms.map(k => k.t).join(', '))), '', C('-- PostgreSQL'), D.sql(`SELECT to_tsvector('english', '${st.text.replace(/'/g, "''").slice(0, 60)}');`), D.esc(a.terms.reduce((m, k) => { (m[k.t] = m[k.t] || []).push(k.pos); return m; }, {}) && Object.entries(a.terms.reduce((m, k) => { (m[k.t] = m[k.t] || []).push(k.pos); return m; }, {})).sort().filter(([t]) => !'were been being am have has had do does did i we he she you they them what which who these those from up down out off over under again once here when where why how all any both each few more most other some own same so too very can just should now about against between through during before after above below while until because'.split(' ').includes(t)).map(([t, p]) => `'${t}':${p.join(',')}`).join(' ')), C('-- ≈ output: both engines use the Snowball stemmer (a refined'), C('--  Porter) and longer stop lists, so a few terms differ')], hl: [3, 7] }; },
        panel: st => { const a = analyze(st.text, st.an); return { title: 'Analyzer', rows: [{ k: 'Tokens', v: a.raw.length }, { k: 'Stop words dropped', v: a.toks.filter(k => k.gone).length }, { k: 'Words changed by stemming', v: a.toks.filter((k, i) => st.an.stem && !k.gone && k.t !== a.afterPoss[i].toLowerCase()).length }, { k: 'Terms indexed', v: a.terms.length, hl: true }], foot: 'This is a real Porter (1980) stemmer running on your text. Stemmers are rules, not dictionaries: "ponies" → "poni" is expected.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Build an inverted index', tag: 'Play',
        body: `<p>An <b>inverted index</b> flips the documents around: for every term, a sorted <b>posting list</b> of the documents containing it (plus how often). Finding "cat" is now one dictionary lookup instead of a scan.</p>
               <p>Index the documents one by one, then add the sentence you typed.</p>`,
        note: ['Why "inverted"?', 'A document normally maps to its words. The index maps each word back to its documents, the same idea as the index at the back of a book.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const all = docsAll(st), I = buildIndex(all.slice(0, st.nIdx)), newT = new Set(st.nIdx ? terms(all[st.nIdx - 1]).map(k => k.t) : []);
            let s = T(16, 20, 'documents', 'bb-b', 'start');
            all.forEach((d, i) => { const y = 28 + i * 30, on = i < st.nIdx, cur = i === st.nIdx - 1; s += R(16, y, 196, 26, cur ? 'on' : on ? 'acc' : 'alt', 5) + T(22, y + 17, `d${i + 1} ${D.esc(d.length > 26 ? d.slice(0, 25) + '…' : d)}`, 'bb-m', 'start', `style="font-size:9.5px;${on ? '' : 'opacity:.55'}"`); });
            const ts = Object.keys(I.idx).sort();
            s += T(228, 20, `dictionary: ${ts.length} terms (sorted) → posting lists`, 'bb-b', 'start');
            const colW = 132, perCol = 24;
            ts.forEach((t, i) => {
              const col = Math.floor(i / perCol), x = 228 + col * colW, y = 30 + (i % perCol) * 16.5; if (col > 2) return;
              const pl = I.idx[t], txt = pl.map(p => (p.doc + 1) + (p.tf > 1 ? '×' + p.tf : '')).join(',');
              s += `<g ${newT.has(t) ? 'class="bb-pop"' : ''}>` + R(x, y, colW - 6, 15, newT.has(t) ? 'hot' : 'alt', 3, 'style="stroke:none"') + T(x + 4, y + 11.5, D.esc(t), 'bb-b', 'start', 'style="font-size:10.5px"') + T(x + colW - 10, y + 11.5, D.esc(txt.length > 11 ? txt.slice(0, 10) + '…' : txt), 'bb-s', 'end', 'style="font-size:9.5px"') + '</g>';
            });
            if (ts.length > perCol * 3) s += T(620, 432, `+${ts.length - perCol * 3} more`, 'bb-s', 'end');
            if (!st.nIdx) s += T(426, 200, 'press “index next” →', 'bb-s');
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="next">index next ▶</button><button class="sbtn" data-a="all">index all</button><button class="sbtn" data-a="reset">reset</button><button class="sbtn ${st.mine ? 'bb-sel' : ''}" data-a="mine">+ add my sentence</button>`, 'bottom');
          o.addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (!a) return; const n = docsAll(st).length;
            if (a === 'next') st.nIdx = Math.min(n, st.nIdx + 1);
            if (a === 'all') st.nIdx = n;
            if (a === 'reset') st.nIdx = 0;
            if (a === 'mine') { st.mine = !st.mine; e.target.classList.toggle('bb-sel', st.mine); st.nIdx = Math.min(st.nIdx, docsAll(st).length); if (st.mine) { st.nIdx = docsAll(st).length; api.toast('Your sentence is now d11'); } }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => { const all = docsAll(st), I = buildIndex(all.slice(0, st.nIdx)), pl = I.idx.cat || []; return { title: 'Building it (Python)', lines: [K('from') + ' collections ' + K('import') + ' defaultdict', 'index = defaultdict(list)          ' + C('# term -> [(doc, tf, positions)]'), K('for') + ' doc_id, text ' + K('in') + ' enumerate(docs):', '    seen = {}', '    ' + K('for') + ' pos, term ' + K('in') + ' analyze(text):', '        seen.setdefault(term, []).append(pos)', '    ' + K('for') + ' term, ps ' + K('in') + ' seen.items():', '        index[term].append((doc_id, len(ps), ps))', '', C(`# index["cat"] = ${D.esc(JSON.stringify(pl.map(p => [p.doc + 1, p.tf])))}`)], hl: [7] }; },
        panel: st => { const all = docsAll(st), I = buildIndex(all.slice(0, st.nIdx)), ps = Object.values(I.idx).reduce((a, p) => a + p.length, 0); return { title: 'Index size', rows: [{ k: 'Documents', v: st.nIdx + ' / ' + all.length }, { k: 'Distinct terms', v: Object.keys(I.idx).length, hl: true }, { k: 'Postings', v: ps }, { k: 'Longest list', v: Object.entries(I.idx).sort((a, b) => b[1].length - a[1].length).slice(0, 1).map(([t, p]) => `${t} (${p.length})`)[0] || '–' }], foot: 'Posting lists are kept sorted by document id. Real engines compress them with delta + variable-byte (or bit-packed) encoding.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Boolean queries', tag: 'Play',
        body: `<p><code>cat AND dog</code> means: walk both <b>sorted posting lists</b> together and keep ids found in both, like zipping two sorted decks. The cost is the length of the lists, not of the documents.</p>
               <p>Pick a query and step the two pointers.</p>`,
        note: ['Start with the rarest', 'Engines intersect the shortest list first and use <b>skip lists</b> (or block indexes) to jump ahead in long lists, so "the AND aardvark" costs about as much as "aardvark".'],
        scene(api) {
          const st = api.st; let tmr = null;
          const get = () => { const p = parseBool(st.bq); if (!p) return null; const A = (FULL.idx[p.a] || []).map(x => x.doc), B = (FULL.idx[p.b] || []).map(x => x.doc); return { p, A, B, m: boolMerge(A, B, p.op) }; };
          const draw = () => {
            const g = get();
            let s = '';
            if (!g) { s += T(320, 200, 'Use the form:  word AND word  ·  word OR word  ·  word AND NOT word', 'bb-s'); api.svg(SVG(640, 520, s)); return; }
            const e = g.m.ev[Math.min(st.bev, g.m.ev.length - 1)], cw = 50;
            const row = (lab, arr, ptr, y) => { let r = T(16, y + 26, D.esc(lab), 'bb-b', 'start') + T(16, y + 42, `${arr.length} docs`, 'bb-s', 'start'); arr.forEach((d, i) => { const x = 130 + i * (cw + 6), act = i === ptr, past = i < ptr; r += R(x, y + 8, cw, 34, act ? 'on' : past ? 'alt' : 'acc', 6, past ? 'style="opacity:.5"' : '') + T(x + cw / 2, y + 30, 'd' + (d + 1), 'bb-m'); }); if (ptr < arr.length) { const x = 130 + ptr * (cw + 6) + cw / 2; r += `<path d="M${x - 7},${y} L${x + 7},${y} L${x},${y + 7}z" style="fill:var(--on)"/>`; } return r; };
            s += row(`"${g.p.a}"`, g.A, e.i, 20) + row(`"${g.p.b}"`, g.B, e.j, 96);
            s += T(16, 196, 'result', 'bb-b', 'start');
            e.out.forEach((d, i) => { s += `<g class="bb-pop">` + R(130 + i * (cw + 6), 176, cw, 34, 'ok', 6) + T(130 + i * (cw + 6) + cw / 2, 198, 'd' + (d + 1), 'bb-m') + '</g>'; });
            s += R(16, 232, 608, 50, e.hit ? 'on' : e.bad ? 'bad' : e.done ? 'ok' : 'alt', 10) + T(30, 254, `${st.bev + 1} / ${g.m.ev.length}`, 'bb-s', 'start') + T(30, 272, D.esc(e.msg), 'bb-t', 'start');
            // the matching docs
            if (e.done) e.out.slice(0, 5).forEach((d, i) => { s += T(16, 310 + i * 20, `d${d + 1}  ${D.esc(DOCS[d].length > 80 ? DOCS[d].slice(0, 79) + '…' : DOCS[d])}`, 'bb-m', 'start', 'style="font-size:10.5px"'); });
            api.svg(SVG(640, 520, s));
          };
          const stop = () => { clearInterval(tmr); tmr = null; };
          const PRE = ['cat AND dog', 'cat OR garden', 'dog AND NOT cat'];
          const o = api.overlay(`<input class="bb-in" id="fs-bq" value="${D.esc(st.bq)}" style="width:180px" spellcheck="false">` + PRE.map(p => `<button class="sbtn bb-chip" data-p="${p}">${p}</button>`).join('') + '<span style="flex-basis:100%;height:0"></span><button class="sbtn" data-a="back">◀</button><button class="sbtn pri" data-a="next">step ▶</button><button class="sbtn" data-a="play">⏵ auto</button>', 'bottom');
          const inp = o.querySelector('#fs-bq');
          inp.addEventListener('input', () => { st.bq = inp.value; st.bev = 0; stop(); draw(); api.refresh(); });
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return; const g = get(); const n = g ? g.m.ev.length : 1;
            if (b.dataset.p) { st.bq = b.dataset.p; inp.value = st.bq; st.bev = 0; stop(); }
            if (b.dataset.a === 'next') { stop(); st.bev = Math.min(n - 1, st.bev + 1); }
            if (b.dataset.a === 'back') { stop(); st.bev = Math.max(0, st.bev - 1); }
            if (b.dataset.a === 'play') { if (tmr) stop(); else { if (st.bev >= n - 1) st.bev = 0; tmr = setInterval(() => { const gg = get(); if (!gg) return stop(); st.bev++; draw(); api.refresh(); if (st.bev >= gg.m.ev.length - 1) stop(); }, 600); } }
            draw(); api.refresh();
          });
          api.onLeave(stop);
          draw();
        },
        code: st => { const p = parseBool(st.bq); return { title: 'Intersecting posting lists', lines: [K('def') + ' intersect(a, b):', '    i = j = 0; out = []', '    ' + K('while') + ' i &lt; len(a) ' + K('and') + ' j &lt; len(b):', '        ' + K('if') + ' a[i] == b[j]: out.append(a[i]); i += 1; j += 1', '        ' + K('elif') + ' a[i] &lt; b[j]: i += 1', '        ' + K('else') + ': j += 1', '    ' + K('return') + ' out', '', C('-- PostgreSQL'), D.sql(`SELECT id FROM docs WHERE tsv @@ to_tsquery('english', '${p ? (p.op === 'AND' ? `${p.ra} & ${p.rb}` : p.op === 'OR' ? `${p.ra} | ${p.rb}` : `${p.ra} & !${p.rb}`) : '...'}');`), C('# Elasticsearch: bool query with must / should / must_not')], hl: [3] }; },
        panel: st => { const p = parseBool(st.bq); if (!p) return { title: 'Query', rows: [{ k: 'Parse', v: 'error', hl: true }] }; const A = (FULL.idx[p.a] || []).length, B = (FULL.idx[p.b] || []).length, m = boolMerge((FULL.idx[p.a] || []).map(x => x.doc), (FULL.idx[p.b] || []).map(x => x.doc), p.op); return { title: 'Merge', rows: [{ k: `"${p.a}" list`, v: A }, { k: `"${p.b}" list`, v: B }, { k: 'Comparisons', v: m.cmp }, { k: 'Results', v: m.out.map(d => 'd' + (d + 1)).join(' ') || 'none', hl: true }], foot: 'Query words are stemmed too: "running" looks up the term "run".' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Ranking: TF-IDF, then BM25', tag: 'Play',
        body: `<p>Which match is <b>best</b>? Score each document: a term counts more if it appears often in that document (<b>term frequency</b>) and less if it appears everywhere (<b>inverse document frequency</b>). <b>BM25</b>, Lucene's default since 2016, adds two knobs: <b>k1</b> caps the reward for repeats, <b>b</b> penalises long documents.</p>
               <p>Switch formulas and drag the sliders.</p>`,
        note: ['Spam resistance', 'With plain TF-IDF, d9 ("cat … cat … cat … cat") wins just by repeating a word. BM25\'s saturation stops that: the 4th "cat" adds far less than the 1st.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const r = score(FULL, st.rq, st.mode, st.k1, st.b), top = r.res.slice(0, 7), mx = Math.max(...top.map(x => x.s), 0.001);
            const cols = ['var(--accent)', 'var(--on)', '#7a6cc4', '#d9534f'];
            let s = T(16, 22, `query: ${D.esc(st.rq)} → terms ${r.qt.map(t => `"${t}"`).join(' ')}`, 'bb-b', 'start');
            r.qt.forEach((t, i) => { s += R(16 + i * 90, 32, 12, 12, '', 3, `style="fill:${cols[i % 4]};stroke:none"`) + T(32 + i * 90, 42, D.esc(t), 'bb-s', 'start'); });
            top.forEach((x, i) => {
              const y = 56 + i * 40, W = 262; let bx = 120;
              s += R(16, y, 430, 34, i === 0 ? 'on' : 'alt', 7) + T(26, y + 15, `#${i + 1}  d${x.d + 1}`, 'bb-b', 'start', 'style="font-size:11.5px"') + T(26, y + 28, `${FULL.len[x.d]} terms`, 'bb-s', 'start', 'style="font-size:9.5px"');
              x.parts.forEach((p, j) => { const w = p.s / mx * W; if (w > 0) s += `<rect x="${bx}" y="${y + 8}" width="${w}" height="18" rx="3" style="fill:${cols[j % 4]}"/>`; bx += w; });
              s += T(440, y + 22, x.s.toFixed(2), 'bb-m', 'end');
            });
            if (!top.length) s += T(230, 150, 'no document contains these terms', 'bb-s');
            // saturation curve
            const X0 = 470, X1 = 620, Y0 = 70, Y1 = 220;
            s += R(458, 50, 168, 210, 'alt', 10) + T(468, 66, 'score vs tf (one term)', 'bb-s', 'start', 'style="font-size:9.5px"');
            const f = tf => st.mode === 'tfidf' ? tf : tf * (st.k1 + 1) / (tf + st.k1 * (1 - st.b + st.b));
            const ymax = st.mode === 'tfidf' ? 10 : Math.max(2.2, st.k1 + 1.2), pts = []; for (let tf = 0; tf <= 10; tf += 0.25) pts.push(`${X0 + tf / 10 * (X1 - X0)},${Y1 - f(tf) / ymax * (Y1 - Y0)}`);
            s += L(X0, Y1, X1, Y1, 'thin') + L(X0, Y0, X0, Y1, 'thin') + `<polyline points="${pts.join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:3"/>`;
            if (st.mode === 'bm25') s += L(X0, Y1 - (st.k1 + 1) / ymax * (Y1 - Y0), X1, Y1 - (st.k1 + 1) / ymax * (Y1 - Y0), 'dash') + T(X1, Y1 - (st.k1 + 1) / ymax * (Y1 - Y0) - 4, `cap k1+1 = ${(st.k1 + 1).toFixed(1)}`, 'bb-s', 'end', 'style="font-size:9px"');
            s += T((X0 + X1) / 2, Y1 + 16, 'tf: 0 → 10', 'bb-s', 'middle', 'style="font-size:9.5px"') + T(468, 252, st.mode === 'tfidf' ? 'grows forever' : 'saturates', 'bb-a', 'start', 'style="font-size:11px"');
            const t0 = top[0]; if (t0) s += R(458, 272, 168, 64, 'acc', 10) + T(468, 290, `winner d${t0.d + 1}`, 'bb-b', 'start') + D.para(468, 306, DOCS[t0.d], 26, 'bb-s', 12).split('</text>').slice(0, 2).join('</text>') + '</text>';
            api.svg(SVG(640, 520, s));
          };
          const o = api.overlay(`<input class="bb-in" id="fs-rq" value="${D.esc(st.rq)}" style="width:170px" spellcheck="false">` + D.btns([['tfidf', 'TF-IDF'], ['bm25', 'BM25']], st.mode, 'md') + `<span style="flex-basis:100%;height:0"></span><label class="slider bb-sl">k1 <input type="range" min="0" max="3" step="0.1" value="${st.k1}" id="fs-k1"><b id="fs-k1v">${st.k1}</b></label><label class="slider bb-sl">b <input type="range" min="0" max="1" step="0.05" value="${st.b}" id="fs-b"><b id="fs-bv">${st.b}</b></label>`, 'bottom');
          o.querySelector('#fs-rq').addEventListener('input', e => { st.rq = e.target.value.slice(0, 40); draw(); api.refresh(); });
          o.querySelector('#fs-k1').addEventListener('input', e => { st.k1 = +e.target.value; o.querySelector('#fs-k1v').textContent = st.k1; draw(); api.refresh(); });
          o.querySelector('#fs-b').addEventListener('input', e => { st.b = +e.target.value; o.querySelector('#fs-bv').textContent = st.b; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !b.dataset.md) return; st.mode = b.dataset.md; D.selBtn(o, 'md', st.mode); draw(); api.refresh(); });
          draw();
        },
        code: st => { const r = score(FULL, st.rq, st.mode, st.k1, st.b), t = r.res[0]; const L1 = st.mode === 'bm25' ? [C('# BM25 (as in Lucene)'), 'idf(t)   = ln(1 + (N - n + 0.5) / (n + 0.5))', 'score(d) = Σ idf(t) · tf·(k1+1) / (tf + k1·(1 - b + b·|d|/avgdl))', `N = ${FULL.N}, avgdl = ${FULL.avg.toFixed(2)}, k1 = ${st.k1}, b = ${st.b}`] : [C('# textbook TF-IDF'), 'idf(t)   = ln(N / n)', 'score(d) = Σ tf(t, d) · idf(t)', `N = ${FULL.N}`];
          const lines = L1.concat(['', C(t ? `# top: d${t.d + 1}` : '# no match')]); if (t) t.parts.forEach(p => lines.push(D.esc(`  "${p.t}": tf=${p.tf}, n=${p.n}` + (p.tf ? `, idf=${p.idf.toFixed(3)}` + (p.tn ? `, |d|=${p.dl} → ${p.s.toFixed(3)}` : ` → ${p.s.toFixed(3)}`) : ' → 0')))); lines.push(D.esc(t ? `  total = ${t.s.toFixed(3)}` : ''));
          return { title: st.mode === 'bm25' ? 'BM25' : 'TF-IDF', lines, hl: [2] }; },
        panel: st => { const r = score(FULL, st.rq, st.mode, st.k1, st.b); return { title: 'Ranking', rows: r.res.slice(0, 4).map((x, i) => ({ k: `#${i + 1} d${x.d + 1}`, sub: DOCS[x.d].slice(0, 30) + '…', v: x.s.toFixed(2), hl: i === 0 })), foot: 'Lucene\'s defaults are k1 = 1.2 and b = 0.75. b = 0 ignores length; k1 = 0 ignores repeats entirely.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Phrases need positions', tag: 'Play',
        body: `<p><code>"lazy dog"</code> must match the words <b>next to each other</b>. So the index also stores each term's <b>positions</b> in every document. A phrase query intersects the doc lists, then checks that position(dog) = position(lazy) + 1. A <b>slop</b> allows gaps.</p>
               <p>Try phrases and raise the slop.</p>`,
        note: ['Stop words keep their place', 'Removed stop words still use up a position, so "garden birds" stays adjacent while "dog … cat" in d7 is 4 positions apart. Positions roughly double the index size, which is why they can be turned off.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const P = phrase(FULL, st.pq, st.slop);
            let s = T(16, 22, `"${D.esc(st.pq)}"${st.slop ? '~' + st.slop : ''}  →  terms ${P.ts.map(t => `"${t}"`).join(' + ')}`, 'bb-b', 'start');
            if (P.ts.length !== 2) { s += T(320, 200, 'type exactly two (non-stop) words', 'bb-s'); api.svg(SVG(640, 520, s)); return; }
            P.ts.forEach((t, i) => { const pl = FULL.idx[t] || []; s += T(16, 48 + i * 18, D.esc(`${t} → ` + (pl.map(p => `d${p.doc + 1}[${p.pos.join(',')}]`).join('  ') || '(none)')), 'bb-m', 'start', 'style="font-size:10.5px"'); });
            let y = 96;
            if (!P.docs.length) s += T(320, 200, 'no document contains both terms', 'bb-s');
            P.docs.slice(0, 5).forEach(d => {
              const toks = docTokens(d.doc), h = 58;
              s += R(16, y, 608, h, d.ok ? 'ok' : 'alt', 8) + T(26, y + 16, `d${d.doc + 1}`, 'bb-b', 'start') + T(612, y + 16, d.ok ? (d.need ? `✓ within slop (needs ${d.need})` : '✓ exact phrase') : `✗ needs slop ${d.need}`, d.ok ? 'bb-g' : 'bb-x', 'end', 'style="font-size:11px"');
              let x = 26; toks.forEach(k => { if (x > 590) return; const w = Math.max(22, k.w.length * 6.4 + 10), mark = k.pos === d.x || k.pos === d.y, stop = STOP.has(k.w.toLowerCase()); s += R(x, y + 24, w, 18, mark ? 'hot' : '', 4, stop ? 'style="opacity:.45"' : '') + T(x + w / 2, y + 37, D.esc(k.w), 'bb-m', 'middle', 'style="font-size:9.5px"') + T(x + w / 2, y + 53, k.pos, 'bb-s', 'middle', `style="font-size:8.5px;${mark ? 'fill:var(--on);font-weight:800' : ''}"`); x += w + 3; });
              y += h + 6;
            });
            api.svg(SVG(640, 520, s));
          };
          const PRE = ['lazy dog', 'cat runs', 'garden birds', 'dog cat', 'running garden'];
          const o = api.overlay(`<input class="bb-in" id="fs-pq" value="${D.esc(st.pq)}" style="width:150px" spellcheck="false">` + PRE.map(p => `<button class="sbtn bb-chip" data-p="${p}">"${p}"</button>`).join('') + `<label class="slider bb-sl">slop <input type="range" min="0" max="6" value="${st.slop}" id="fs-sl"><b id="fs-slv">${st.slop}</b></label>`, 'bottom');
          const inp = o.querySelector('#fs-pq');
          inp.addEventListener('input', () => { st.pq = inp.value.slice(0, 30); draw(); api.refresh(); });
          o.querySelector('#fs-sl').addEventListener('input', e => { st.slop = +e.target.value; o.querySelector('#fs-slv').textContent = st.slop; draw(); api.refresh(); });
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !b.dataset.p) return; st.pq = b.dataset.p; inp.value = st.pq; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Phrase queries', lines: [C('# Elasticsearch'), 'GET docs/_search', `{ "query": { "match_phrase": { "body": { "query": "${D.esc(st.pq)}", "slop": ${st.slop} } } } }`, '', C(D.esc('-- PostgreSQL: <-> means "followed by", <N> = N apart')), D.sql(`SELECT id FROM docs WHERE tsv @@ phraseto_tsquery('english', '${st.pq}');`), D.sql(`SELECT to_tsquery('english', '${st.pq.split(/\s+/).join(" <-> ")}');`)], hl: [2] }),
        panel: st => { const P = phrase(FULL, st.pq, st.slop); return { title: 'Phrase check', rows: [{ k: 'Docs with both terms', v: P.docs.length }, { k: 'Phrase matches', v: P.docs.filter(d => d.ok).length, hl: true }, { k: 'Slop', v: st.slop }], foot: 'Slop is an edit distance on positions: words further apart need more, and reversing two words costs 2.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Segments, merging and GIN', tag: 'Deep dive',
        body: `<p>Lucene (inside <b>Elasticsearch</b> and <b>OpenSearch</b>) never edits an index file. New documents are buffered, then a <b>refresh</b> writes a small immutable <b>segment</b>. Deletes only mark documents dead. Searches visit every segment, so a background <b>merge</b> keeps combining them.</p>
               <p>PostgreSQL's <b>GIN</b> index has a similar trick: a <b>pending list</b>.</p>`,
        note: ['Near real-time', 'Elasticsearch refreshes every 1 s by default, which is why a new document is searchable about a second later, not instantly. TieredMergePolicy merges about 10 similar-sized segments at a time.'],
        scene(api) {
          const st = api.st;
          const drawLucene = () => {
            const S = st.seg; let s = T(16, 22, 'Lucene index · one shard', 'bb-b', 'start');
            s += R(16, 36, 160, 70, S.buf ? 'on' : 'alt', 10) + T(96, 58, 'in-memory buffer', 'bb-s') + T(96, 86, `${S.buf} docs`, 'bb-h') + T(96, 122, S.buf ? 'not searchable yet' : '', 'bb-x', 'middle', 'style="font-size:11px"');
            s += L(180, 71, 216, 71, '', 'marker-end="url(#bb-ar)"') + T(198, 112, 'refresh', 'bb-s', 'middle', 'style="font-size:9.5px"');
            const segs = S.segs.slice().sort((a, b) => b.docs - a.docs), tot = segs.reduce((a, g) => a + g.docs, 0) || 1;
            s += T(222, 30, `${segs.length} segments on disk (immutable)`, 'bb-s', 'start');
            segs.slice(0, 9).forEach((g, i) => { const y = 38 + i * 28, w = 40 + 340 * Math.sqrt(g.docs / Math.max(...segs.map(x => x.docs))); s += `<g class="${g.fresh ? 'bb-pop' : ''}">` + R(222, y, w, 22, g.fresh ? 'hot' : 'full', 4) + (g.del ? R(222 + w * (1 - g.del / g.docs), y, w * g.del / g.docs, 22, 'badf', 0, 'style="opacity:.8"') : '') + T(228, y + 15, `_${g.id.toString(36)}  ${g.docs} docs${g.del ? ` (${g.del} deleted)` : ''}`, 'bb-w', 'start', 'style="font-size:10px"') + '</g>'; });
            if (segs.length > 9) s += T(222, 304, `+${segs.length - 9} more`, 'bb-s', 'start');
            const live = S.segs.reduce((a, g) => a + g.docs - g.del, 0), dead = S.segs.reduce((a, g) => a + g.del, 0);
            s += R(16, 140, 190, 120, 'alt', 10) + T(28, 162, 'a search visits', 'bb-s', 'start') + T(28, 192, `${segs.length} segment${segs.length === 1 ? '' : 's'}`, segs.length > 8 ? 'bb-x' : 'bb-h', 'start') + T(28, 216, `${live} live docs`, 'bb-s', 'start') + T(28, 232, `${dead} deleted, skipped`, 'bb-s', 'start') + T(28, 248, `${S.merges} merges so far`, 'bb-s', 'start');
            s += R(16, 318, 608, 44, 'acc', 10) + T(30, 345, D.esc(S.log), 'bb-t', 'start');
            return s;
          };
          const drawGin = () => {
            const G = st.gin; let s = T(16, 22, 'PostgreSQL GIN index on to_tsvector(body)  ·  fastupdate = on', 'bb-b', 'start');
            s += R(16, 40, 290, 240, 'alt', 10) + T(30, 62, 'main GIN tree', 'bb-b', 'start') + T(30, 80, 'term → posting tree (sorted TIDs)', 'bb-s', 'start');
            [[160, 110], [90, 170], [230, 170], [60, 230], [120, 230], [200, 230], [260, 230]].forEach(([x, y], i) => { if (i) s += L(i < 3 ? 160 : i < 5 ? 90 : 230, i < 3 ? 124 : 184, x, y - 12, 'thin'); s += R(x - 26, y - 12, 52, 24, 'full', 5) + T(x, y + 4, ['m', 'd', 's', 'cat', 'dog', 'run', 'tree'][i], 'bb-w', 'middle', 'style="font-size:10px"'); });
            s += T(30, 270, `${D.num(G.tree)} rows indexed`, 'bb-m', 'start');
            s += R(326, 40, 298, 240, G.pend ? 'on' : 'alt', 10) + T(340, 62, 'pending list (unsorted)', 'bb-b', 'start') + T(340, 80, 'new entries appended here first', 'bb-s', 'start');
            const show = Math.min(G.pend, 60); for (let i = 0; i < show; i++) s += R(340 + (i % 12) * 23, 92 + Math.floor(i / 12) * 26, 19, 20, 'hot', 3);
            s += T(340, 254, `${D.num(G.pend * 10)} rows waiting`, 'bb-m', 'start') + T(340, 270, 'flushed at gin_pending_list_limit (4MB)', 'bb-s', 'start', 'style="font-size:10px"');
            s += R(16, 296, 608, 70, 'acc', 10) + T(30, 318, `a search = tree lookup + linear scan of ${D.num(G.pend * 10)} pending rows`, G.pend > 30 ? 'bb-x' : 'bb-b', 'start') + D.para(30, 338, G.log || 'Inserts are cheap because they skip the tree. VACUUM (or autovacuum, or a full list) moves the pending entries into the tree in one sorted batch.', 92, 'bb-s', 14);
            return s;
          };
          const draw = () => api.svg(SVG(640, 520, st.segMode === 'lucene' ? drawLucene() : drawGin()));
          const ctrls = () => st.segMode === 'lucene' ? '<button class="sbtn pri" data-a="add">+ index 50 docs</button><button class="sbtn" data-a="ref">refresh</button><button class="sbtn" data-a="del">delete 20</button><button class="sbtn" data-a="force">force merge</button>' : '<button class="sbtn pri" data-a="ins">INSERT 100 rows</button><button class="sbtn" data-a="vac">VACUUM</button>';
          const o = api.overlay('', 'bottom');
          const mount = () => { o.innerHTML = D.btns([['lucene', 'Lucene segments'], ['gin', 'PostgreSQL GIN']], st.segMode, 'sm') + '<span style="flex-basis:100%;height:0"></span>' + ctrls(); };
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return; const S = st.seg, G = st.gin;
            S.segs.forEach(g => { g.fresh = false; });
            if (b.dataset.sm) { st.segMode = b.dataset.sm; mount(); }
            const a = b.dataset.a;
            if (a === 'add') { S.buf += 50; S.log = `50 docs buffered (${S.buf} total). Refresh to make them searchable.`; }
            if (a === 'ref') { if (!S.buf) S.log = 'Nothing to refresh.'; else { S.segs.push({ id: S.nextId++, docs: S.buf, del: 0, fresh: true }); const n = S.buf; S.buf = 0; const m = tieredMerge(S, 4); S.log = `Refresh wrote a ${n}-doc segment.` + (m ? ' Too many small segments: merged them in the background.' : ''); if (m) api.toast('Merge! Small segments combined, deleted docs purged'); } }
            if (a === 'del') { const live = S.segs.filter(g => g.docs - g.del > 0); if (!live.length) S.log = 'No documents to delete.'; else { let k = 20; const r = D.rng(S.nextId * 7 + S.merges); while (k-- > 0) { const g = live[Math.floor(r() * live.length)]; if (g.del < g.docs) g.del++; } S.log = '20 docs marked deleted in a live-docs bitmap. The bytes stay until a merge.'; } }
            if (a === 'force') { if (S.segs.length) { const live = S.segs.reduce((x, g) => x + g.docs - g.del, 0); S.segs = [{ id: S.nextId++, docs: live, del: 0, fresh: true }]; S.merges++; S.log = 'Force merge to 1 segment: fastest searches, but an expensive rewrite. Use it on indexes that no longer change.'; } }
            if (a === 'ins') { G.pend += 10; G.log = G.pend >= 40 ? 'Pending list hit the limit: the inserting backend had to merge it into the tree itself (a latency spike).' : '100 rows appended to the pending list. Fast insert, slower searches.'; if (G.pend >= 40) { G.tree += G.pend * 10; G.pend = 0; api.toast('Pending list full: flushed during an INSERT'); } }
            if (a === 'vac') { G.tree += G.pend * 10; G.log = G.pend ? `VACUUM merged ${G.pend * 10} pending rows into the tree in one sorted pass.` : 'Pending list already empty.'; G.pend = 0; }
            draw(); api.refresh();
          });
          mount(); draw();
        },
        code: st => st.segMode === 'lucene' ? { title: 'Elasticsearch', lines: ['PUT docs/_settings', '{ "index": { "refresh_interval": "1s" } }   ' + C('// the default'), '', 'GET _cat/segments/docs?v', C(`// ${st.seg.segs.length} segments, ${st.seg.segs.reduce((a, g) => a + g.del, 0)} deleted docs`), '', 'POST docs/_forcemerge?max_num_segments=1', '', C('// bulk loads: turn refresh off, then back on'), 'PUT docs/_settings { "index": { "refresh_interval": "-1" } }'], hl: [3] } : { title: 'PostgreSQL full-text', lines: [D.sql('ALTER TABLE docs ADD COLUMN tsv tsvector'), D.sql("  GENERATED ALWAYS AS (to_tsvector('english', body)) STORED;"), D.sql('CREATE INDEX docs_tsv ON docs USING GIN (tsv)'), D.sql('  WITH (fastupdate = on);'), '', D.sql("SELECT id, ts_rank(tsv, q) AS rank"), D.sql("  FROM docs, to_tsquery('english', 'cat & garden') q"), D.sql('  WHERE tsv @@ q ORDER BY rank DESC LIMIT 10;'), '', D.sql("SHOW gin_pending_list_limit;   -- 4MB"), D.sql('VACUUM docs;   -- also flushes the pending list')], hl: [2] },
        panel: st => st.segMode === 'lucene' ? { title: 'Shard', rows: [{ k: 'Buffered', v: st.seg.buf }, { k: 'Segments', v: st.seg.segs.length, hl: true }, { k: 'Merges', v: st.seg.merges }, { k: 'Merge rule (demo)', v: '4 per tier' }], foot: 'Immutable segments make caching and concurrency simple: readers never see a half-written file. Merging is the price.' } : { title: 'GIN', rows: [{ k: 'Rows in tree', v: D.num(st.gin.tree) }, { k: 'Rows pending', v: D.num(st.gin.pend * 10), hl: true }], foot: 'ts_rank is not BM25; for BM25 ranking in PostgreSQL people use extensions or an external engine.' },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>You built a search engine: an <b>analyzer</b>, an <b>inverted index</b> with positions, <b>posting-list</b> merges, and <b>BM25</b> ranking. Try it on the 10 documents.</p>
               <p>Next: searching by <b>meaning</b> instead of words. Vector databases.</p>`,
        scene(api) {
          const st = api.st;
          const draw = () => {
            const r = score(FULL, st.sq, 'bm25', 1.2, 0.75), qt = new Set(r.qt);
            let s = T(16, 24, `${r.res.length} result${r.res.length === 1 ? '' : 's'} for "${D.esc(st.sq)}" (BM25)`, 'bb-b', 'start');
            r.res.slice(0, 6).forEach((x, i) => {
              const y = 38 + i * 58; s += R(16, y, 608, 50, i === 0 ? 'on' : 'alt', 9) + T(28, y + 18, `d${x.d + 1}`, 'bb-b', 'start') + T(612, y + 18, x.s.toFixed(2), 'bb-m', 'end');
              let xx = 28; docTokens(x.d).forEach(k => { const m = qt.has(porter(k.w.toLowerCase().replace(/'s$/, ''))), w = k.w.length * 6.6 + 5; if (xx + w > 610) return; s += `<text class="bb-m" x="${xx}" y="${y + 38}" style="font-size:11px;${m ? 'fill:var(--accent);font-weight:800;text-decoration:underline' : ''}">${D.esc(k.w)}</text>`; xx += w; });
            });
            if (!r.res.length) s += T(320, 160, 'no matches: try "cat", "running dog", "garden"', 'bb-s');
            api.svg(SVG(640, 420, s));
          };
          const o = api.overlay(`<input class="bb-in" id="fs-sq" value="${D.esc(st.sq)}" spellcheck="false" style="width:300px">`, 'bottom');
          o.querySelector('#fs-sq').addEventListener('input', e => { st.sq = e.target.value.slice(0, 40); draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Analyzed query', lines: [C('# your query, after the analyzer:'), D.esc(JSON.stringify(terms(st.sq).map(k => k.t)))], hl: [1] }),
        quiz: [
          { q: "Why can't a normal B-tree index speed up LIKE '%cat%'?", o: ['B-trees only store numbers', 'The leading wildcard means there is no fixed prefix to search the sorted keys by', 'LIKE is not SQL'], a: 1, why: 'B-trees find keys by prefix order. With % in front, every row must be checked.' },
          { q: 'What does an inverted index map?', o: ['Each document to its words', 'Each term to a sorted list of documents (and positions) containing it', 'Each word to its synonyms'], a: 1, why: 'Term → posting list, like the index at the back of a book.' },
          { q: 'In BM25, what does the k1 parameter control?', o: ['How fast extra repeats of a term stop adding score', 'How many results are returned', 'The penalty for stop words'], a: 0, why: 'k1 sets term-frequency saturation; b sets length normalisation.' },
        ],
      },
    ],
  });
})();
