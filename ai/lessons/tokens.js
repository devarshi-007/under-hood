// Lesson · Tokens & Embeddings
window.AIK = window.AIK || (() => {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const KW = /^(import|from|def|return|for|in|if|elif|else|while|True|False|None|with|as|break|class|try|except|raise|not|and|or|lambda|continue|pass|async|await|self)$/;
  const py = line => { let out = '', m; const re = /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|([A-Za-z_]\w*)|(\d+(?:\.\d+)?)|([\s\S])/g;
    while ((m = re.exec(line))) out += m[1] ? `<span class="c">${esc(m[1])}</span>` : m[2] ? `<span class="s">${esc(m[2])}</span>` : m[3] ? (KW.test(m[3]) ? `<span class="k">${m[3]}</span>` : m[3]) : m[4] ? `<span class="n">${m[4]}</span>` : esc(m[5]);
    return out; };
  const code = (title, src, hl = [], dim = []) => ({ title, lines: src.map(py), hl, dim });
  const svg = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const css = (id, text) => { if (document.getElementById(id)) return; const c = document.createElement('style'); c.id = id; c.textContent = text; document.head.appendChild(c); };
  const softmax = a => { const m = Math.max(...a), e = a.map(v => Math.exp(v - m)), s = e.reduce((x, y) => x + y, 0); return e.map(v => v / s); };
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const pt = (svgEl, e) => { const p = svgEl.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svgEl.getScreenCTM().inverse()); };
  const HUES = ['#16867d', '#e08a00', '#5b6ee1', '#d9534f', '#3fa34d', '#a855c4'];
  const chip = (x, y, w, h, label, hue, cls = '', extra = '') => `<g class="aik-chip ${cls}" ${extra}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" style="fill:color-mix(in srgb,${hue} 24%,var(--panel));stroke:${hue}"/><text x="${x + w / 2}" y="${y + h / 2 + 1}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text></g>`;
  css('aik-css', `svg .aik-t{fill:var(--ink);font:600 13px var(--sans)} svg .aik-b{fill:var(--ink);font:800 15px var(--sans)} svg .aik-h{fill:var(--ink);font:800 18px var(--sans)}
    svg .aik-s{fill:var(--ink2);font:600 11px var(--mono)} svg .aik-m{fill:var(--ink);font:700 12px var(--mono)} svg .aik-w{fill:#fff;font:700 12px var(--mono)}
    svg .aik-chip rect{stroke-width:1.6} svg .aik-chip text{fill:var(--ink);font:700 13px var(--mono)} svg .aik-chip.dim{opacity:.3} svg .aik-chip.pop{animation:aikpop .35s cubic-bezier(.2,1.6,.4,1)}
    svg [data-id]{cursor:pointer} svg .aik-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .aik-card.acc{stroke:var(--accent);stroke-width:2.2} svg .aik-card.on{stroke:var(--on);stroke-width:2.4}
    svg .aik-ax{stroke:var(--line);stroke-width:1.2} svg .aik-grid{stroke:var(--line);stroke-width:.8;stroke-dasharray:3 4}
    svg .aik-bar{fill:var(--accent)} svg .aik-bar.on{fill:var(--on)} svg .aik-bar.off{fill:var(--ink3);opacity:.35} svg .aik-track{fill:var(--panel2);stroke:var(--line)}
    svg .aik-arrow{stroke:var(--ink);stroke-width:2.5;fill:none} svg .aik-arrow.acc{stroke:var(--accent)} svg .aik-arrow.on{stroke:var(--on)}
    svg .aik-fade{animation:aikfade .4s ease-out both} @keyframes aikfade{from{opacity:0}} @keyframes aikpop{from{transform:translateY(8px);opacity:0}}
    svg .aik-flow{stroke:var(--on);stroke-width:3;fill:none;stroke-dasharray:8 7;animation:flow .5s linear infinite}
    .aik-sel{font:700 13px var(--sans);border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:10px;padding:8px 10px}
    .sbtn.act{background:var(--accent-soft);border-color:var(--accent);color:var(--accent-ink)}`);
  return { esc, py, code, svg, css, softmax, dot, pt, HUES, chip };
})();

(() => {
  const K = window.AIK, esc = K.esc;
  K.css('tok-css', `svg .tok-dot{stroke:var(--panel);stroke-width:2} svg .tok-lbl{fill:var(--ink);font:700 13px var(--sans)} svg .tok-lbl.on{fill:var(--accent-ink);font-weight:800}
    svg .tok-nb{stroke:var(--accent);stroke-width:2;stroke-dasharray:5 4} svg .tok-cell{stroke:var(--panel);stroke-width:.5}`);

  // ---------- toy tokenizer: byte fallback (ids 0-255) + a small learned vocabulary (ids 256+) ----------
  const VOC = [...new Set(['the', ' the', 'The', ' a', 'a', ' cat', ' sat', ' on', ' mat', ' dog', ' is', ' are', ' and', ' of', ' to', ' in', 'I', ' I', ' love', ' like',
    ' token', ' tokens', 'token', 'ization', 'iz', 'ation', ' un', 'un', 'believ', 'able', 'ably', 'ing', 'ed', 'er', 'est', 's', 'ly', ' re', ' play', 'play', ' run', 'ning',
    ' model', ' models', ' language', ' learn', ' learning', ' machine', ' hello', 'Hello', ' world', ',', '.', '!', '?', ' it', ' was', ' not', ' quick', ' brown', ' fox',
    ' jumps', ' over', ' lazy', ' happy', ' happi', 'ness', ' new', ' anti', 'dis', 'establish', 'ment', 'arian', 'ism', ' super', 'cal', 'if', 'rag', 'il', 'istic', 'exp', 'ial',
    'id', 'ocious', ' AI', ' Claude', ' computer', ' comput', ' science', ' pizza', ' is', ' good', ' very', ' word', ' words', ' rare', ' common', ' split', ' into', ' pieces',
    ' 20', '20', '26', ' 2026', ' def', ' print', '(', ')', ':', '()', ' x', ' =', ' +', ' 1', '1', ' ch', 'at', 'bot', ' bot', ' ice', ' cream', ' Bon', 'jour', ' le', ' mon', 'de',
    ' tok', 'en', ' em', 'bed', 'ding', 'dings', ' embed', ' embedding', ' embeddings', ' this', ' that', ' what', ' how', ' you', ' your', ' are', ' do', ' can', ' will', ' be',
    ' have', ' for', ' with', ' from', ' by', ' at', ' or', ' an', ' all', ' my', ' we', ' they', ' he', ' she', ' his', ' her', 'ly', 'ful', 'less', 'tion', 'ive', 'al', 're',
    'pre', 'pro', 'in', 'on', 'or', 'an', 'ar', 'th', 'he', 'st', 'ou', 'ch', 'sh', 'ing', ' s', ' t', ' w', ' m', ' b', ' c', ' p', ' f', ' d', ' h', ' l', ' g', ' n', ' r', ' e', ' o'])];
  const VID = new Map(VOC.map((v, i) => [v, 256 + i]));
  const MAXL = Math.max(...VOC.map(v => v.length));
  function tokenize(text) {
    const out = []; let i = 0;
    while (i < text.length) {
      let hit = null;
      for (let L = Math.min(MAXL, text.length - i); L > 0; L--) { const s = text.substr(i, L); if (VID.has(s)) { hit = s; break; } }
      if (hit) { out.push({ s: hit, id: VID.get(hit) }); i += hit.length; continue; }
      const cp = text.codePointAt(i), ch = String.fromCodePoint(cp), bytes = new TextEncoder().encode(ch);
      if (bytes.length === 1) out.push({ s: ch, id: bytes[0] });
      else bytes.forEach(b => out.push({ s: '<' + b.toString(16).toUpperCase() + '>', id: b, byte: true }));
      i += ch.length;
    }
    return out;
  }
  const show = s => s.replace(/ /g, '␣');
  const wordsOf = t => (t.trim().match(/\S+/g) || []).length;
  // lay token chips out in wrapped rows
  function chipRows(toks, x0, y0, W, o = {}) {
    let x = x0, y = y0, s = ''; const h = o.h || 34, gap = o.ids ? 30 : 10;
    toks.forEach((t, i) => {
      const w = Math.max(30, show(t.s).length * 8.6 + 14);
      if (x + w > x0 + W) { x = x0; y += h + gap; }
      const hue = t.byte ? '#8a8a8a' : K.HUES[i % K.HUES.length];
      s += K.chip(x, y, w, h, show(t.s), hue, o.pop && i >= o.pop ? 'pop' : '');
      if (o.ids) s += `<text class="aik-s" x="${x + w / 2}" y="${y + h + 15}" text-anchor="middle">${t.id}</text>`;
      x += w + 6;
    });
    return { s, bottom: y + h + gap };
  }

  // ---------- BPE trainer (Sennrich et al. 2016 toy corpus) ----------
  const PAPER = { low: 5, lower: 2, newest: 6, widest: 3 };
  const bpeInit = corpus => ({ words: Object.entries(corpus).map(([w, n]) => ({ sym: [...w, '_'], n })), merges: [] });
  function pairCounts(B) {
    const c = new Map();
    B.words.forEach(w => { for (let i = 0; i < w.sym.length - 1; i++) { const k = w.sym[i] + '\u0001' + w.sym[i + 1]; c.set(k, (c.get(k) || 0) + w.n); } });
    return [...c.entries()].map(([k, n]) => ({ a: k.split('\u0001')[0], b: k.split('\u0001')[1], n })).sort((x, y) => y.n - x.n);
  }
  function bpeStep(B) {
    const top = pairCounts(B)[0]; if (!top) return null;
    B.words.forEach(w => { const o = []; for (let i = 0; i < w.sym.length; i++) { if (i < w.sym.length - 1 && w.sym[i] === top.a && w.sym[i + 1] === top.b) { o.push(top.a + top.b); i++; } else o.push(w.sym[i]); } w.sym = o; });
    B.merges.push(top); return top;
  }

  // ---------- 2D embedding map ----------
  const WORDS = {
    king: [2, 8.6, 0], queen: [6, 8.6, 0], prince: [2.7, 7, 0], princess: [6.7, 7, 0], man: [2, 4.6, 0], woman: [6, 4.6, 0], boy: [2.7, 3, 0], girl: [6.7, 3, 0],
    France: [10.4, 8.8, 1], Paris: [10.4, 5.4, 1], Italy: [13, 9.2, 1], Rome: [13, 5.8, 1], Japan: [15.8, 8.8, 1], Tokyo: [15.8, 5.4, 1],
    cat: [9.6, 2.2, 2], kitten: [10.6, 1.2, 2], dog: [12, 2.4, 2], puppy: [13, 1.4, 2], apple: [16.2, 2.6, 3], banana: [17.6, 1.6, 3], pizza: [18.6, 3, 3],
  };
  const GH = ['#5b6ee1', '#16867d', '#e08a00', '#d9534f'];
  const MX = 30, MY = 70, SX = 33, SY = 40; // map transform: 0..20 x 0..10 -> screen
  const sx = x => MX + x * SX, sy = y => MY + (10 - y) * SY;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const nearest = (p, skip = []) => Object.entries(WORDS).filter(([w]) => !skip.includes(w)).map(([w, v]) => ({ w, d: dist(p, v) })).sort((a, b) => a.d - b.d);
  function mapSVG(o = {}) {
    let s = `<rect class="aik-card" x="${MX - 16}" y="${MY - 30}" width="${20 * SX + 32}" height="${10 * SY + 56}" rx="14"/>`;
    for (let g = 0; g <= 20; g += 2) s += `<line class="aik-grid" x1="${sx(g)}" y1="${sy(0)}" x2="${sx(g)}" y2="${sy(10)}"/>`;
    for (let g = 0; g <= 10; g += 2) s += `<line class="aik-grid" x1="${sx(0)}" y1="${sy(g)}" x2="${sx(20)}" y2="${sy(g)}"/>`;
    s += o.under || '';
    Object.entries(WORDS).forEach(([w, [x, y, g]]) => {
      const on = (o.on || []).includes(w), dim = o.dimOthers && !on;
      s += `<g data-id="${w}" style="${dim ? 'opacity:.35' : ''}"><circle class="tok-dot" cx="${sx(x)}" cy="${sy(y)}" r="${on ? 9 : 7}" fill="${GH[g]}"/><text class="tok-lbl ${on ? 'on' : ''}" x="${sx(x) + 11}" y="${sy(y) + 4}">${w}</text></g>`;
    });
    return s + (o.over || '');
  }
  const arrow = (x1, y1, x2, y2, cls = '', id = 'tokah') => `<line class="aik-arrow ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${id})"/>`;
  const markers = `<defs>${[['tokah', 'var(--ink)'], ['tokahA', 'var(--accent)'], ['tokahO', 'var(--on)']].map(([id, c]) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join('')}</defs>`;
  const ANALOG = [['king', 'man', 'woman'], ['Paris', 'France', 'Italy'], ['Tokyo', 'Japan', 'France'], ['queen', 'woman', 'man'], ['boy', 'man', 'woman']];

  // deterministic pseudo-random vector for an id
  const vec = (id, d) => { let x = (id * 2654435761) % 4294967296; return Array.from({ length: d }, () => { x = (x * 1103515245 + 12345) % 2147483648; return (x / 2147483648) * 2 - 1; }); };
  const cellCol = v => v >= 0 ? `color-mix(in srgb,#16867d ${Math.round(v * 100)}%,var(--panel2))` : `color-mix(in srgb,#e08a00 ${Math.round(-v * 100)}%,var(--panel2))`;

  Course.register({
    id: 'tokens',
    state: () => ({ text: 'I love unbelievable tokenization!', bpe: bpeInit(PAPER), bpeSrc: 'paper', ex: 0, pick: 'king', an: 0, anStage: 3, va: [3.2, 1.4], vb: [1.2, 3.1], dim: 768 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Text becomes tokens', tag: 'Concept',
        body: `<p>A language model never sees letters. First a <b>tokenizer</b> chops your text into <b>tokens</b>: common words, word pieces, or single bytes. Each token is a number, its <b>id</b>.</p>
               <p>Type anything below and watch it split.</p>`,
        note: ['Rule of thumb', 'In English, one token is roughly <b>¾ of a word</b>, or about 4 characters. Models are priced and limited in tokens, not words.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const t = tokenize(st.text.slice(0, 80)), r = chipRows(t, 30, 100, 540, { ids: true });
            api.svg(K.svg(600, 420, `<text class="aik-s" x="30" y="86">TOKENS · each chip is one token, the grey number is its id</text>${r.s}
              <text class="aik-h" x="30" y="${Math.max(r.bottom + 40, 300)}" style="font-size:26px">${t.length} tokens</text><text class="aik-t" x="30" y="${Math.max(r.bottom + 66, 326)}">${st.text.length} characters · ${wordsOf(st.text)} words · ${(st.text.length / Math.max(1, t.length)).toFixed(1)} characters per token</text>`));
          };
          const o = api.overlay(`<input class="sinput" id="tok-in" style="width:520px;font-size:16px" maxlength="80" value="${esc(st.text)}" autocomplete="off">`);
          const inp = o.querySelector('#tok-in');
          inp.oninput = () => { st.text = inp.value; draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('Toy tokenizer (greedy longest match)', ['def tokenize(text, vocab):', '  ids, i = [], 0', '  while i < len(text):', '    # longest vocab entry starting at i', '    piece = longest_match(text, i, vocab)', '    if piece:', '      ids.append(vocab[piece])', '      i += len(piece)', '    else:  # unknown: raw UTF-8 bytes', '      ids += list(text[i].encode())', '      i += 1', '  return ids', '', `tokenize(${JSON.stringify(st.text.slice(0, 18))}...)`, '# -> ' + tokenize(st.text).slice(0, 6).map(t => t.id).join(', ') + ' ...'], [13, 14]),
        panel: st => { const t = tokenize(st.text); return { title: 'Counts', rows: [{ k: 'Characters', v: st.text.length }, { k: 'Words', v: wordsOf(st.text) }, { k: 'Tokens', v: t.length, hl: true }, { k: 'Byte fallbacks', sub: 'unknown pieces', v: t.filter(x => x.id < 256).length }],
          foot: 'This toy vocabulary has ' + (256 + VOC.length) + ' entries. Real tokenizers have about <b>30,000 to 250,000</b>.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Learning a vocabulary: BPE', tag: 'Play',
        body: `<p>Where does the vocabulary come from? <b>Byte-Pair Encoding</b> (BPE) learns it. Start with single characters, find the <b>most frequent adjacent pair</b>, glue it into one new symbol, and repeat.</p>
               <p>Press <b>Merge</b> and watch frequent chunks like <code>est</code> appear.</p>`,
        note: ['Real history', 'BPE began as a 1994 compression trick. Sennrich et al. used it for translation models in 2016, with exactly this low / lower / newest / widest example. GPT models use a byte-level version.'],
        scene(api) {
          const st = api.st;
          const draw = last => {
            const B = st.bpe, pc = pairCounts(B).slice(0, 5);
            let s = `<text class="aik-s" x="30" y="40">CORPUS · word × count (_ marks the end of a word)</text>`;
            B.words.slice(0, 8).forEach((w, r) => {
              const y = 56 + r * 50;
              s += `<text class="aik-m" x="30" y="${y + 22}">×${w.n}</text>`;
              let x = 72; w.sym.forEach((sy, k) => { const wd = Math.max(26, sy.length * 9 + 12), isNew = last && sy === last.a + last.b;
                s += K.chip(x, y, wd, 32, sy, isNew ? '#e08a00' : '#16867d', isNew ? 'pop' : ''); x += wd + 4; });
            });
            s += `<rect class="aik-card" x="470" y="26" width="226" height="190" rx="12"/><text class="aik-s" x="486" y="50">MOST FREQUENT PAIRS</text>`;
            pc.forEach((p, i) => { s += `<text class="aik-m" x="486" y="${78 + i * 28}" ${i === 0 ? 'style="fill:var(--accent)"' : ''}>${esc(p.a)} + ${esc(p.b)}</text><rect class="aik-bar ${i === 0 ? '' : 'off'}" x="590" y="${66 + i * 28}" width="${p.n / pc[0].n * 70}" height="14" rx="4"/><text class="aik-s" x="${596 + p.n / pc[0].n * 70}" y="${78 + i * 28}">${p.n}</text>`; });
            if (!pc.length) s += `<text class="aik-t" x="486" y="80">Nothing left to merge</text>`;
            s += `<rect class="aik-card" x="470" y="230" width="226" height="200" rx="12"/><text class="aik-s" x="486" y="254">LEARNED MERGES (${B.merges.length})</text>`;
            B.merges.slice(-6).forEach((m, i) => { const n = B.merges.length - Math.min(6, B.merges.length) + i + 1;
              s += `<text class="aik-m" x="486" y="${282 + i * 25}">${n}. ${esc(m.a)} + ${esc(m.b)} → <tspan style="fill:var(--on)">${esc(m.a + m.b)}</tspan></text>`; });
            api.svg(K.svg(720, 480, s));
          };
          const o = api.overlay(`<button class="sbtn pri" id="tok-m">Merge top pair</button><button class="sbtn" id="tok-m5">Merge ×5</button><button class="sbtn" id="tok-src">Train on my text</button><button class="sbtn" id="tok-r">Reset</button>`, 'bottom');
          o.querySelector('#tok-m').onclick = () => { const m = bpeStep(st.bpe); if (m && m.a + m.b === 'est') api.toast('<b>est</b> is now one symbol: newest + widest share it'); draw(m); api.refresh(); };
          o.querySelector('#tok-m5').onclick = () => { let m; for (let i = 0; i < 5; i++) m = bpeStep(st.bpe) || m; draw(m); api.refresh(); };
          o.querySelector('#tok-src').onclick = () => {
            const c = {}; (st.text.toLowerCase().match(/[a-z]+/g) || ['hello']).forEach(w => c[w] = (c[w] || 0) + 1);
            st.bpe = bpeInit(c); st.bpeSrc = 'yours'; draw(); api.refresh();
          };
          o.querySelector('#tok-r').onclick = () => { st.bpe = bpeInit(PAPER); st.bpeSrc = 'paper'; draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('BPE training loop', ['from collections import Counter', '', 'def train_bpe(words, num_merges):', '    merges = []', '    for _ in range(num_merges):', '        pairs = Counter()', '        for word, n in words.items():', '            for a, b in zip(word, word[1:]):', '                pairs[a, b] += n', '        best = max(pairs, key=pairs.get)', '        words = merge(words, best)  # glue', '        merges.append(best)', '    return merges', '', `# merges so far: ${st.bpe.merges.length}`], [9, 10]),
        panel: st => { const syms = new Set(st.bpe.words.flatMap(w => w.sym)); return { title: 'Vocabulary', rows: [{ k: 'Corpus', v: st.bpeSrc === 'paper' ? 'paper example' : 'your text' }, { k: 'Merges learned', v: st.bpe.merges.length, hl: true }, { k: 'Symbols in use', v: syms.size }, { k: 'Total symbols', sub: 'tokens to encode corpus', v: st.bpe.words.reduce((a, w) => a + w.sym.length * w.n, 0) }],
          foot: 'Each merge adds one vocabulary entry and makes the corpus <b>shorter</b> in tokens. Real tokenizers run tens of thousands of merges on terabytes of text.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Why tokens are not words', tag: 'Concept',
        body: `<p>Common words get <b>one token</b>. Rare words, names, numbers and other languages get <b>split into pieces</b>, because the tokenizer never saw them often enough to learn a merge.</p>
               <p>Click an example to compare.</p>`,
        note: ['Why it matters', 'Splitting explains classic model slips: counting letters in a word is hard when the model sees <code>straw</code> + <code>berry</code>, not ten letters.'],
        scene(api) {
          const st = api.st;
          const EX = ['the cat sat on the mat', 'unbelievably', 'antidisestablishmentarianism', 'supercalifragilisticexpialidocious', 'Bonjour le monde', 'in 2026', 'def f(x): print(x)', 'I love 🍕'];
          const draw = () => {
            let s = `<text class="aik-s" x="30" y="40">EXAMPLE · TOKENS · TOKENS PER WORD</text>`;
            EX.forEach((e, i) => {
              const y = 54 + i * 54, t = tokenize(e), on = st.ex === i, ratio = t.length / wordsOf(e);
              s += `<g data-id="ex${i}"><rect class="aik-card ${on ? 'acc' : ''}" x="24" y="${y}" width="672" height="46" rx="10"/>`;
              let x = 36; t.slice(0, 14).forEach((tk, k) => { const w = Math.max(24, show(tk.s).length * 8.6 + 10); if (x + w < 600) s += K.chip(x, y + 8, w, 30, show(tk.s), tk.byte ? '#8a8a8a' : K.HUES[k % 6], on ? 'pop' : ''); x += w + 4; });
              s += `<text class="aik-b" x="630" y="${y + 29}" text-anchor="end">${t.length}</text><text class="aik-s" x="684" y="${y + 28}" text-anchor="end">${ratio.toFixed(1)}/w</text></g>`;
            });
            api.svg(K.svg(720, 500, s));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (!g) return; st.ex = +g.dataset.id.slice(2); draw(); api.refresh(); if (st.ex === 7) api.toast('An emoji is 4 UTF-8 bytes, so <b>4 byte tokens</b> here'); });
          draw();
        },
        code: st => { const EX = ['the cat sat on the mat', 'unbelievably', 'antidisestablishmentarianism', 'supercalifragilisticexpialidocious', 'Bonjour le monde', 'in 2026', 'def f(x): print(x)', 'I love 🍕'];
          const t = tokenize(EX[st.ex]); return K.code('Selected example', [`text = ${JSON.stringify(EX[st.ex])}`, `tokens = ${JSON.stringify(t.map(x => x.s)).slice(0, 60)}`, `ids    = ${JSON.stringify(t.map(x => x.id)).slice(0, 60)}`, `len(tokens) = ${t.length}`], [3]); },
        panel: () => ({ title: 'Splits in the wild', rows: [{ k: 'Common English word', v: '1 token' }, { k: 'Rare long word', v: 'many tokens', hl: true }, { k: 'Non-English text', v: 'often more' }, { k: 'Emoji', v: 'several bytes' }],
          foot: 'Tokenizers trained mostly on English make other languages <b>cost more tokens</b> for the same meaning.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Embeddings: meaning as places', tag: 'Concept',
        body: `<p>An id like 1042 means nothing by itself. So each token id looks up a row in a big table: its <b>embedding</b>, a list of numbers that acts like coordinates on a map of meaning.</p>
               <p>Training pulls similar words <b>close together</b>. Click a word to see its nearest neighbours.</p>`,
        note: ['Squashed for your eyes', 'Real embeddings have hundreds or thousands of dimensions. This map is a hand-made 2D sketch of the idea.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const p = WORDS[st.pick], nb = nearest(p, [st.pick]).slice(0, 3);
            const under = nb.map(n => `<line class="tok-nb" x1="${sx(p[0])}" y1="${sy(p[1])}" x2="${sx(WORDS[n.w][0])}" y2="${sy(WORDS[n.w][1])}"/>`).join('');
            const over = `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="18" fill="none" stroke="var(--accent)" stroke-width="2.5" class="aik-fade"/>`;
            api.svg(K.svg(720, 520, `<text class="aik-s" x="30" y="30">EMBEDDING SPACE (2D sketch) · click any word</text>` + mapSVG({ on: [st.pick, ...nb.map(n => n.w)], under, over }) +
              `<text class="aik-t" x="30" y="${MY + 10 * SY + 56}">Nearest to <tspan style="font-weight:800;fill:var(--accent)">${st.pick}</tspan>: ${nb.map(n => `${n.w} (${n.d.toFixed(1)})`).join(' · ')}</text>`));
          };
          api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { st.pick = g.dataset.id; draw(); api.refresh(); } });
          draw();
        },
        code: st => K.code('Token id → embedding row', ['import torch', '', 'vocab_size, d = 50_000, 768', 'E = torch.nn.Embedding(vocab_size, d)  # learned table', '', `ids = torch.tensor([tok_id("${st.pick}")])`, 'vectors = E(ids)            # shape (1, 768)', '', `# in our 2D sketch: ${st.pick} = [${WORDS[st.pick].slice(0, 2).join(', ')}]`], [6]),
        panel: st => ({ title: 'Selected word', rows: [{ k: 'Word', v: st.pick, hl: true }, { k: 'Coordinates', v: WORDS[st.pick].slice(0, 2).join(', ') }, ...nearest(WORDS[st.pick], [st.pick]).slice(0, 3).map((n, i) => ({ k: `Neighbour ${i + 1}`, v: n.w }))],
          foot: 'Nobody hand-places these points. They start random and move during training until words used in <b>similar contexts</b> end up close.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Arithmetic on meaning', tag: 'Play',
        body: `<p>Directions in the space carry meaning too. Going from <b>man</b> to <b>woman</b> is roughly the same step as going from <b>king</b> to <b>queen</b>.</p>
               <p>So <code>king − man + woman</code> lands near <b>queen</b>. Pick an analogy and press Play.</p>`,
        note: ['Real history', 'The famous king − man + woman ≈ queen result came from <b>word2vec</b> (Mikolov et al., Google, 2013), trained on news text with 300-dimensional vectors.'],
        scene(api) {
          const st = api.st; let tm = null;
          const draw = () => {
            const [a, b, c] = ANALOG[st.an], A = WORDS[a], B = WORDS[b], C = WORDS[c], R = [A[0] - B[0] + C[0], A[1] - B[1] + C[1]], M = [A[0] - B[0], A[1] - B[1]];
            const ans = nearest(R, [a, b, c])[0];
            let over = '';
            if (st.anStage >= 1) over += arrow(sx(B[0]), sy(B[1]), sx(A[0]), sy(A[1]), 'acc' + (st.anStage === 1 ? ' aik-fade' : ''), 'tokahA') + `<text class="aik-s" x="${(sx(B[0]) + sx(A[0])) / 2 + 8}" y="${(sy(B[1]) + sy(A[1])) / 2}" style="fill:var(--accent)">${a} − ${b}</text>`;
            if (st.anStage >= 2) over += arrow(sx(C[0]), sy(C[1]), sx(C[0] + M[0]), sy(C[1] + M[1]), 'on' + (st.anStage === 2 ? ' aik-fade' : ''), 'tokahO');
            if (st.anStage >= 3) over += `<circle cx="${sx(R[0])}" cy="${sy(R[1])}" r="20" fill="none" stroke="var(--on)" stroke-width="3" class="aik-fade"/>`;
            const label = `${a} − ${b} + ${c} ≈ ${st.anStage >= 3 ? ans.w : '?'}`;
            api.svg(K.svg(720, 520, markers + `<text class="aik-s" x="30" y="30">VECTOR ARITHMETIC</text>` + mapSVG({ on: [a, b, c, ...(st.anStage >= 3 ? [ans.w] : [])], dimOthers: true, over }) +
              `<text class="aik-h" x="690" y="30" text-anchor="end">${label}</text>`));
          };
          const play = () => { clearInterval(tm); st.anStage = 0; draw(); tm = setInterval(() => { st.anStage++; draw(); if (st.anStage >= 3) { clearInterval(tm); api.refresh(); } }, 700); };
          api.onLeave(() => clearInterval(tm));
          const o = api.overlay(`<select class="aik-sel" id="tok-an">${ANALOG.map((x, i) => `<option value="${i}" ${i === st.an ? 'selected' : ''}>${x[0]} − ${x[1]} + ${x[2]}</option>`).join('')}</select><button class="sbtn pri" id="tok-play">▶ Play</button>`, 'bottom');
          o.querySelector('#tok-an').onchange = e => { st.an = +e.target.value; play(); };
          o.querySelector('#tok-play').onclick = play;
          draw();
        },
        code: st => { const [a, b, c] = ANALOG[st.an]; return K.code('Analogy by vector math', ['import numpy as np', '', `v = E["${a}"] - E["${b}"] + E["${c}"]`, '# closest word, skipping the inputs', 'best = max(candidates,', '           key=lambda w: cos(E[w], v))', `print(best)   # -> ${nearest([WORDS[a][0] - WORDS[b][0] + WORDS[c][0], WORDS[a][1] - WORDS[b][1] + WORDS[c][1]], [a, b, c])[0].w}`], [2, 6]); },
        panel: st => { const [a, b, c] = ANALOG[st.an], R = [WORDS[a][0] - WORDS[b][0] + WORDS[c][0], WORDS[a][1] - WORDS[b][1] + WORDS[c][1]];
          return { title: 'The sum', rows: [{ k: a, v: WORDS[a].slice(0, 2).join(', ') }, { k: '− ' + b, v: WORDS[b].slice(0, 2).join(', ') }, { k: '+ ' + c, v: WORDS[c].slice(0, 2).join(', ') }, { k: '= point', v: R.map(v => +v.toFixed(1)).join(', '), hl: true }, { k: 'Nearest word', v: nearest(R, [a, b, c])[0].w }],
          foot: 'In real models these analogies hold only <b>roughly</b>, and they also absorb biases from the training text.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Cosine similarity', tag: 'Play',
        body: `<p>How close are two meanings? Measure the <b>angle</b> between their vectors. <b>Cosine similarity</b> is 1 when they point the same way, 0 at right angles, and −1 when opposite.</p>
               <p>Drag the two arrow tips.</p>`,
        note: ['Formula', 'cos θ = (a · b) / (|a| |b|). The dot product multiplies matching numbers and adds them up. Search engines rank documents this way.'],
        scene(api) {
          const st = api.st, O = [360, 270], S = 60;
          let drag = null;
          const draw = () => {
            const [a, b] = [st.va, st.vb], c = K.dot(a, b) / (Math.hypot(...a) * Math.hypot(...b)), ang = Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
            const P = v => [O[0] + v[0] * S, O[1] - v[1] * S];
            let s = markers + `<text class="aik-s" x="30" y="30">DRAG THE ORANGE AND TEAL TIPS</text>`;
            for (let g = -5; g <= 5; g++) s += `<line class="aik-grid" x1="${O[0] + g * S}" y1="30" x2="${O[0] + g * S}" y2="510"/>`;
            for (let g = -4; g <= 4; g++) s += `<line class="aik-grid" x1="40" y1="${O[1] + g * S}" x2="680" y2="${O[1] + g * S}"/>`;
            s += `<line class="aik-ax" x1="40" y1="${O[1]}" x2="680" y2="${O[1]}"/><line class="aik-ax" x1="${O[0]}" y1="30" x2="${O[0]}" y2="510"/>`;
            const a1 = Math.atan2(a[1], a[0]), a2 = Math.atan2(b[1], b[0]); let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
            const pts = Array.from({ length: 21 }, (_, i) => { const t = a1 + d * i / 20; return `${O[0] + Math.cos(t) * 50},${O[1] - Math.sin(t) * 50}`; }).join(' ');
            s += `<polyline points="${pts}" fill="none" stroke="var(--ink2)" stroke-width="2"/>`;
            [[a, 'acc', 'tokahA', 'a', '#16867d'], [b, 'on', 'tokahO', 'b', '#e08a00']].forEach(([v, cl, mk, id, col]) => { const [x, y] = P(v);
              s += arrow(O[0], O[1], x, y, cl, mk) + `<circle data-id="${id}" cx="${x}" cy="${y}" r="13" fill="${col}" fill-opacity=".25" stroke="${col}" stroke-width="2" style="cursor:grab"/><text class="aik-b" x="${x + 16}" y="${y - 10}">${id}</text>`; });
            s += `<rect class="aik-card" x="480" y="410" width="210" height="88" rx="12"/><text class="aik-s" x="496" y="434">ANGLE ${ang.toFixed(0)}°</text><text class="aik-h" x="496" y="466">cos θ = ${c.toFixed(2)}</text><text class="aik-s" x="496" y="488">${c > 0.8 ? 'very similar' : c > 0.3 ? 'somewhat related' : c > -0.3 ? 'unrelated' : 'opposite'}</text>`;
            api.svg(K.svg(720, 520, s));
          };
          const svgEl = () => api.stage.querySelector('svg');
          api.stage.addEventListener('pointerdown', e => { const g = e.target.closest('[data-id]'); if (g) { drag = g.dataset.id; e.preventDefault(); } });
          const mv = e => { if (!drag) return; const p = K.pt(svgEl(), e); let v = [(p.x - O[0]) / S, (O[1] - p.y) / S]; if (Math.hypot(...v) < 0.4) return; v = v.map(x => Math.max(-5, Math.min(5, +x.toFixed(1)))); if (drag === 'a') st.va = v; else st.vb = v; draw(); api.refresh(); };
          const up = () => drag = null;
          addEventListener('pointermove', mv); addEventListener('pointerup', up); api.onLeave(() => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); });
          api.stage.style.touchAction = 'none';
          const o = api.overlay(`<button class="sbtn" data-p="0">Same way</button><button class="sbtn" data-p="1">Right angle</button><button class="sbtn" data-p="2">Opposite</button><button class="sbtn" data-p="3">Same way, different length</button>`, 'bottom');
          const PR = [[[3, 1], [2.8, 1.3]], [[3, 1], [-1, 3]], [[3, 1], [-3, -1]], [[1, 1], [4, 4]]];
          o.querySelectorAll('button').forEach(bn => bn.onclick = () => { [st.va, st.vb] = PR[+bn.dataset.p].map(v => v.slice()); draw(); api.refresh(); if (bn.dataset.p === '3') api.toast('Length ignored: cosine only cares about <b>direction</b>'); });
          draw();
        },
        code: st => { const c = K.dot(st.va, st.vb) / (Math.hypot(...st.va) * Math.hypot(...st.vb)); return K.code('Cosine similarity in numpy', ['import numpy as np', '', `a = np.array([${st.va.join(', ')}])`, `b = np.array([${st.vb.join(', ')}])`, '', `dot = a @ b             # ${K.dot(st.va, st.vb).toFixed(2)}`, `na, nb = np.linalg.norm(a), np.linalg.norm(b)`, `norms = na * nb         # ${(Math.hypot(...st.va) * Math.hypot(...st.vb)).toFixed(2)}`, `cos = dot / norms       # ${c.toFixed(3)}`], [8]); },
        panel: st => ({ title: 'Live numbers', rows: [{ k: 'a', v: `[${st.va.join(', ')}]` }, { k: 'b', v: `[${st.vb.join(', ')}]` }, { k: 'a · b', v: K.dot(st.va, st.vb).toFixed(2) }, { k: 'cos θ', v: (K.dot(st.va, st.vb) / (Math.hypot(...st.va) * Math.hypot(...st.vb))).toFixed(3), hl: true }],
          foot: 'With vectors normalised to length 1, cosine similarity is just the dot product, which GPUs compute extremely fast.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'How many dimensions?', tag: 'Deep dive',
        body: `<p>Two dimensions can only hold two ideas, like royalty and gender. Real models use <b>hundreds to thousands</b> of dimensions, so each direction can capture some shade of meaning, grammar or style.</p>
               <p>Slide to grow one token's vector. Each cell is one number.</p>`,
        note: ['Not human-readable', 'Single dimensions rarely mean one clean thing. Meaning is spread across many of them at once, which is why interpretability research is hard.'],
        scene(api) {
          const st = api.st;
          const REF = [['word2vec', 300, 0], ['BERT-base, GPT-2 small', 768, 1], ['GPT-2 XL', 1600, 0], ['GPT-3 175B', 12288, 2]];
          const draw = () => {
            const d = st.dim, show = Math.min(d, 768), v = vec(1042, show), cols = show <= 64 ? 16 : show <= 256 ? 32 : 48, cs = Math.min(36, 620 / cols);
            let s = `<text class="aik-s" x="40" y="34">EMBEDDING OF ONE TOKEN · ${d.toLocaleString()} numbers${d > show ? ' (first 768 shown)' : ''}</text>`;
            v.forEach((x, i) => s += `<rect class="tok-cell" x="${40 + (i % cols) * cs}" y="${46 + Math.floor(i / cols) * cs}" width="${cs}" height="${cs}" fill="${cellCol(x)}"/>`);
            const by = 330, lx = v2 => 60 + (Math.log2(v2) - 1) / 13 * 600;
            s += `<text class="aik-s" x="40" y="${by - 14}">REAL MODELS (log scale)</text><line class="aik-ax" x1="60" y1="${by + 70}" x2="660" y2="${by + 70}"/>`;
            [2, 16, 128, 1024, 8192].forEach(t => s += `<line class="aik-ax" x1="${lx(t)}" y1="${by + 66}" x2="${lx(t)}" y2="${by + 74}"/><text class="aik-s" x="${lx(t)}" y="${by + 90}" text-anchor="middle">${t}</text>`);
            REF.forEach(([n, v2, r], i) => s += `<circle cx="${lx(v2)}" cy="${by + 70}" r="5" fill="var(--accent)"/><line class="aik-grid" x1="${lx(v2)}" y1="${by + 70}" x2="${lx(v2)}" y2="${by + 4 + r * 20}"/><text class="aik-s" x="${lx(v2) + (i === 3 ? -4 : 4)}" y="${by + r * 20}" text-anchor="${i === 3 ? 'end' : 'start'}" style="fill:var(--ink)">${n} ${v2}</text>`);
            s += `<polygon points="${lx(d)},${by + 60} ${lx(d) - 8},${by + 46} ${lx(d) + 8},${by + 46}" fill="var(--on)"/>`;
            api.svg(K.svg(720, 450, s));
          };
          const o = api.overlay(`<span class="slider">dimensions <input type="range" min="1" max="13" step="0.25" value="${Math.log2(st.dim)}" id="tok-d" style="width:240px"><b id="tok-dv">${st.dim}</b></span>`, 'bottom');
          o.querySelector('#tok-d').oninput = e => { st.dim = Math.round(2 ** +e.target.value); o.querySelector('#tok-dv').textContent = st.dim; draw(); api.refresh(); };
          draw();
        },
        code: st => K.code('Size of the embedding table', ['vocab_size = 50_257   # GPT-2', `d_model = ${st.dim}`, '', 'params = vocab_size * d_model', `# = ${(50257 * st.dim).toLocaleString()} numbers`, 'bytes = params * 2    # fp16', `# = ${(50257 * st.dim * 2 / 1e6).toFixed(1)} MB`], [4, 6]),
        panel: st => ({ title: 'This size', rows: [{ k: 'Dimensions', v: st.dim.toLocaleString(), hl: true }, { k: 'Table params', sub: '50k vocab', v: (50257 * st.dim / 1e6).toFixed(1) + 'M' }, { k: 'Table memory', sub: 'fp16', v: (50257 * st.dim * 2 / 1e6).toFixed(0) + ' MB' }],
          foot: 'GPT-2 small uses 768 dimensions; GPT-3 uses 12,288. Dedicated embedding models for search typically output a few hundred to a few thousand numbers per text.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The whole front door of a language model: <b>text → tokens → ids → vectors</b>. Type to run the pipeline. Next lesson: how these vectors <b>look at each other</b>.</p>`,
        quiz: [
          { q: 'Why does a rare word use several tokens?', o: ['It is longer than 10 letters', 'The tokenizer never learned a single entry for it, so it uses pieces', 'Models refuse rare words', 'Each letter is always one token'], a: 1, why: 'Vocabulary entries come from frequent pairs in training text. Rare words get spelled out from smaller pieces.' },
          { q: 'Cosine similarity of two vectors pointing the same way is…', o: ['0', '−1', '1', 'their length'], a: 2, why: 'cos 0° = 1. Length does not matter, only direction.' },
          { q: 'What is an embedding?', o: ['A compressed text file', 'A learned list of numbers representing a token', 'The token id', 'A prompt template'], a: 1, why: 'Each token id selects a row of learned numbers: coordinates in meaning-space.' },
        ],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const t = tokenize(st.text.slice(0, 40)).slice(0, 9);
            let s = `<text class="aik-s" x="30" y="50">1 · TEXT</text><text class="aik-b" x="30" y="78">“${esc(st.text.slice(0, 40))}”</text><text class="aik-s" x="30" y="122">2 · TOKENS AND IDS</text>`;
            const W = 660 / Math.max(t.length, 1);
            t.forEach((tk, i) => { const x = 30 + i * W, w = W - 8;
              s += K.chip(x, 134, w, 32, show(tk.s).slice(0, Math.floor(w / 8.6)), tk.byte ? '#8a8a8a' : K.HUES[i % 6], 'pop');
              s += `<text class="aik-m" x="${x + w / 2}" y="${196}" text-anchor="middle">${tk.id}</text><line class="aik-flow" x1="${x + w / 2}" y1="206" x2="${x + w / 2}" y2="236"/>`;
              vec(tk.id, 12).forEach((v, k) => s += `<rect class="tok-cell" x="${x + w / 2 - 12}" y="${244 + k * 18}" width="24" height="18" fill="${cellCol(v)}"/>`); });
            s += `<text class="aik-s" x="30" y="490">3 · ONE VECTOR PER TOKEN (12 of the ${'768'} numbers shown) → into the model</text>`;
            api.svg(K.svg(720, 510, s));
          };
          const o = api.overlay(`<input class="sinput" id="tok-in2" style="width:420px;font-size:16px" maxlength="40" value="${esc(st.text.slice(0, 40))}" autocomplete="off">`);
          o.querySelector('#tok-in2').oninput = e => { st.text = e.target.value; draw(); };
          draw();
        },
      },
    ],
  });
})();
