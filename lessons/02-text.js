// Lesson 2 · Text & Pictures
(() => {
  const bitsOf = (n, w = 8) => n.toString(2).padStart(w, '0').split('').map(Number);
  const css = document.createElement('style');
  css.textContent = `svg .box.cr.on .ft{fill:#ff5a5a} svg .box.cg.on .ft{fill:#3ccf6e} svg .box.cb.on .ft{fill:#4d8dff}
    svg .box.cr.on .fr,svg .box.cg.on .fr,svg .box.cb.on .fr{fill:var(--face-l)}
    .atab{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;font:12px var(--mono)} .atab span{background:var(--panel2);border:1px solid var(--line);border-radius:6px;padding:2px 4px;text-align:center} .atab b{color:var(--ink)}
    .pxrow{letter-spacing:2px} .swatch{display:inline-block;width:46px;height:16px;border-radius:4px;border:1px solid var(--line);vertical-align:middle}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const ascii = s => [...s].filter(c => c.charCodeAt(0) < 128);
  const show = c => c === ' ' ? '␣' : c;
  const SECRET = 'CHIP';
  const PRESETS = { invader: [0x18, 0x3c, 0x7e, 0xdb, 0xff, 0x24, 0x5a, 0xa5], heart: [0, 0x66, 0xff, 0xff, 0xff, 0x7e, 0x3c, 0x18], smile: [0x3c, 0x42, 0xa5, 0x81, 0xa5, 0x99, 0x42, 0x3c], clear: [0, 0, 0, 0, 0, 0, 0, 0] };

  // rows of bytes, one per character, with a letter cube in front
  function drawRows(api, chars, o = {}) {
    Iso.reset(32); let s = '';
    chars.forEach((c, i) => {
      const y = i * 1.6, code = typeof c === 'number' ? c : c.charCodeAt(0);
      s += Iso.box(-1.8, y - 0.3, -0.3, 10.2, 1.3, 0.3, { cls: 'board' });
      const label = o.hide && !o.hide[i] ? '?' : (typeof c === 'number' ? String.fromCharCode(c) : show(c));
      s += Iso.box(-1.5, y, 0, 0.9, 0.9, 1.1, { cls: 'plain' + (label !== '?' && o.hide ? ' on' : ''), extra: Iso.textL(-1.05, y + 0.9, 0.55, label, 'big', 22) });
      bitsOf(code).forEach((b, k) => s += Iso.box(k * 1.0, y + 0.1, 0, 0.75, 0.75, b ? 0.75 : 0.25, { cls: b ? 'on' : '' }));
      if (o.nums && o.nums[i]) s += Iso.pill(8.3, y + 0.4, 0.3, code, 'acc');
    });
    api.svg(Iso.svg(s, 40, 560, 340));
  }

  function drawPixels(api, rows, last, click = true) {
    Iso.reset(30); let s = Iso.box(-0.4, -0.4, -0.35, 8 * 1.05 + 0.75, 8 * 1.05 + 0.75, 0.35, { cls: 'board' });
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const on = (rows[r] >> (7 - c)) & 1, id = r * 8 + c;
      s += Iso.box(c * 1.05, r * 1.05, 0, 1, 1, on ? 0.8 : 0.12, { cls: (click ? 'click ' : '') + (on ? 'on ' : 'plain ') + (id === last ? 'pop' : ''), id });
    }
    api.svg(Iso.svg(s, 30));
  }

  Course.register({
    id: 'text',
    state: () => ({ txt: 'Hi!', guess: '', hints: 0, pix: PRESETS.invader.slice(), rgb: [255, 140, 0], byte: 65 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Letters are numbers', tag: 'Concept',
        body: `<p>A byte is just a number from 0 to 255. So how does a computer store "Hi!"?</p>
               <p>Everyone simply <b>agreed</b> on a table: <code>A</code> = 65, <code>B</code> = 66 and so on. It's called <b>ASCII</b> (1963). Type something.</p>`,
        note: ['Look closely', '<code>A</code> is 65 and <code>a</code> is 97, exactly 32 apart. Upper and lower case differ by <b>one single bit</b>. That was designed on purpose.'],
        tasks: [['type3', 'Type at least 3 characters'], ['case', 'Type both A and a and compare their bits']],
        scene(api) {
          const st = api.st;
          const draw = () => drawRows(api, ascii(st.txt).slice(0, 7));
          const o = api.overlay(`<input class="sinput" id="tin" maxlength="7" value="${st.txt}" placeholder="type…" autocomplete="off">`);
          const inp = o.querySelector('#tin');
          inp.oninput = () => {
            st.txt = inp.value; draw(); api.refresh();
            if (ascii(st.txt).filter(c => c !== ' ').length >= 3) api.check('type3');
            if (st.txt.includes('A') && st.txt.includes('a')) api.check('case');
          };
          draw(); setTimeout(() => inp.focus(), 50);
        },
        code: st => ({ title: 'What gets stored', lines: ascii(st.txt).slice(0, 7).map(c => `<span class="s">'${show(c)}'</span>  →  <span class="n">${String(c.charCodeAt(0)).padStart(3, ' ')}</span>  →  ${bitsOf(c.charCodeAt(0)).join('')}`).concat(ascii(st.txt).length ? [] : ['<span class="c">// type something above</span>']) }),
        panel: st => ({ title: 'Bytes used', rows: [{ k: 'Characters', v: ascii(st.txt).length }, { k: 'Bytes', v: ascii(st.txt).length, hl: true }, { k: 'Bits', v: ascii(st.txt).length * 8 }],
          foot: 'Today we use <b>Unicode</b>, a much bigger table with ~150,000 characters, every script on Earth plus emoji 🍕. An emoji takes 4 bytes.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Crack the code', tag: 'Game',
        body: `<p>A secret 4-letter word is hidden in these bytes. Each row is one letter.</p>
               <p>Add up the lit cubes (128 · 64 · 32 · 16 · 8 · 4 · 2 · 1), then look the number up in the letter table.</p>`,
        tasks: [['crack', 'Decode the secret word']],
        scene(api) {
          const st = api.st;
          const draw = () => drawRows(api, [...SECRET], { hide: [...SECRET].map((c, i) => st.guess[i] === c), nums: [...SECRET].map((_, i) => i < st.hints) });
          const o = api.overlay(`<input class="sinput" id="gin" maxlength="4" placeholder="????" style="width:180px;letter-spacing:8px;text-transform:uppercase" autocomplete="off" value="${st.guess}"><button class="sbtn" id="hint">💡 Hint</button>`);
          o.querySelector('#gin').oninput = e => { st.guess = e.target.value.toUpperCase(); draw(); if (st.guess === SECRET) api.check('crack'); };
          o.querySelector('#hint').onclick = () => { if (st.hints < 4) st.hints++; draw(); };
          draw();
        },
        code: () => ({ title: 'How to read one row', lines: ['<span class="c">// row 1: lights on at 64, 2 and 1</span>', '<span class="n">64</span> + <span class="n">2</span> + <span class="n">1</span> = <span class="n">67</span>', '<span class="n">67</span> → look up in the table → <span class="s">?</span>'], hl: [1] }),
        panel: () => ({ title: 'Letter table (ASCII)', foot: '<div class="atab">' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, i) => `<span><b>${c}</b> ${65 + i}</span>`).join('') + '</div>' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'Pictures are grids', tag: 'Concept',
        body: `<p>Split a picture into tiny squares called <b>pixels</b>. In the simplest case each pixel is one bit: lit or dark.</p>
               <p>A row of 8 pixels is exactly <b>one byte</b>. Click or drag to paint.</p>`,
        note: ['Scale it up', 'A phone photo has about <b>12 million</b> pixels, each with 24 bits of colour. That\'s roughly 36 MB before compression.'],
        tasks: [['paint15', 'Paint at least 15 pixels'], ['clearit', 'Clear it and draw your own']],
        scene(api) {
          const st = api.st; let paint = null;
          const count = () => st.pix.reduce((a, r) => a + bitsOf(r).filter(Boolean).length, 0);
          const draw = last => drawPixels(api, st.pix, last);
          const set = (id, on) => {
            const r = id >> 3, m = 1 << (7 - (id & 7)), was = st.pix[r];
            st.pix[r] = on ? st.pix[r] | m : st.pix[r] & ~m;
            if (was !== st.pix[r]) { draw(id); api.refresh(); if (count() >= 15) api.check('paint15'); if (st.cleared && count() >= 6) api.check('clearit'); }
          };
          api.stage.addEventListener('pointerdown', e => { const g = e.target.closest('[data-id]'); if (!g) return; e.preventDefault(); const id = +g.dataset.id; paint = !((st.pix[id >> 3] >> (7 - (id & 7))) & 1); set(id, paint); });
          api.stage.addEventListener('pointerover', e => { const g = e.target.closest('[data-id]'); if (g && paint !== null) set(+g.dataset.id, paint); });
          const up = () => paint = null; addEventListener('pointerup', up); api.onLeave(() => removeEventListener('pointerup', up));
          api.stage.style.touchAction = 'none';
          api.overlay(Object.keys(PRESETS).map(k => `<button class="sbtn" data-p="${k}">${{ invader: '👾', heart: '❤️', smile: '🙂', clear: 'Clear' }[k]}</button>`).join(''), 'bottom')
            .querySelectorAll('button').forEach(b => b.onclick = () => { st.pix = PRESETS[b.dataset.p].slice(); if (b.dataset.p === 'clear') st.cleared = true; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'The image in memory', lines: st.pix.map((r, i) => `row ${i}: <span class="n">${bitsOf(r).join('')}</span>  = ${String(r).padStart(3, ' ')}`) }),
        panel: st => ({ title: 'Image size', rows: [{ k: 'Pixels', v: 64 }, { k: 'Lit', v: st.pix.reduce((a, r) => a + bitsOf(r).filter(Boolean).length, 0), hl: true }, { k: 'Bytes needed', v: 8 }],
          foot: `<div style="display:flex;gap:14px;align-items:center"><div style="display:grid;grid-template-columns:repeat(8,10px);gap:2px">${st.pix.flatMap(r => bitsOf(r)).map(b => `<i style="width:10px;height:10px;border-radius:2px;background:${b ? 'var(--on)' : 'var(--line)'}"></i>`).join('')}</div><span>Flat view of your drawing. The whole thing is just <b>8 numbers</b>.</span></div>` }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Colour is three numbers', tag: 'Play',
        body: `<p>For colour, each pixel gets <b>three bytes</b>: how much <b style="color:#ff5a5a">red</b>, <b style="color:#3ccf6e">green</b> and <b style="color:#4d8dff">blue</b> light to mix, each 0–255.</p>
               <p>Your screen really does this: every pixel is three tiny lights.</p>`,
        note: ['Count them', '256 × 256 × 256 = <b>16.7 million</b> colours from just 24 bits.'],
        tasks: [['yellow', 'Make yellow (light mixes differently than paint!)'], ['white', 'Make white']],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(30); const [r, g, b] = st.rgb;
            let s = `<g style="--tint:rgb(${r},${g},${b})">` + Iso.box(-0.4, -0.4, -0.35, 4.6, 4.6, 0.35, { cls: 'board' }) + Iso.box(0, 0, 0, 3.8, 3.8, 3.2, { cls: 'tint plain' }) + '</g>';
            ['cr', 'cg', 'cb'].forEach((cl, row) => {
              const y = row * 1.3;
              s += Iso.box(5.6, y - 0.2, -0.3, 8.4, 1.2, 0.3, { cls: 'board' });
              bitsOf(st.rgb[row]).forEach((bit, k) => s += Iso.box(5.8 + k * 1.0, y, 0, 0.75, 0.75, bit ? 0.7 : 0.2, { cls: cl + (bit ? ' on' : '') }));
            });
            s += Iso.pill(1.9, 1.9, 3.2, '#' + st.rgb.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(), 'acc', 60);
            api.svg(Iso.svg(s));
          };
          const o = api.overlay(['R', 'G', 'B'].map((c, i) => `<span class="slider">${c} <input type="range" min="0" max="255" value="${st.rgb[i]}" data-i="${i}"><b>${st.rgb[i]}</b></span>`).join(''), 'bottom');
          o.querySelectorAll('input').forEach(inp => inp.oninput = () => {
            st.rgb[+inp.dataset.i] = +inp.value; inp.nextElementSibling.textContent = inp.value; draw(); api.refresh();
            const [r, g, b] = st.rgb;
            if (r > 230 && g > 230 && b < 30) api.check('yellow');
            if (r > 240 && g > 240 && b > 240) api.check('white');
          });
          draw();
        },
        code: st => ({ title: 'One pixel', lines: [`pixel = { r: <span class="n">${st.rgb[0]}</span>, g: <span class="n">${st.rgb[1]}</span>, b: <span class="n">${st.rgb[2]}</span> }`, `hex   = <span class="s">#${st.rgb.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()}</span>`, `bits  = ${st.rgb.map(v => bitsOf(v).join('')).join(' ')}`] }),
        panel: st => ({ title: 'Mixing light', rows: [{ k: 'Red', v: st.rgb[0] }, { k: 'Green', v: st.rgb[1] }, { k: 'Blue', v: st.rgb[2] }, { k: 'Colour', v: `<span class="swatch" style="background:rgb(${st.rgb})"></span>`, hl: true }], foot: 'Hint: red light + green light = yellow.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Same bits, many meanings', tag: 'Big idea',
        body: `<p>Here's the twist: the byte <code>01000001</code> is the number 65, the letter A, a row of pixels and a shade of grey, <b>all at once</b>.</p>
               <p>Bits have no meaning on their own. The <b>program reading them</b> decides. Click the cubes and watch all four readings change.</p>`,
        note: ['That\'s why', 'If you open a photo in a text editor you see garbage symbols: the same bits read with the wrong agreement.'],
        tasks: [['z', 'Make the letter Z'], ['seven', 'Make the character "7" (hint: it is not the number 7)']],
        scene(api) {
          const st = api.st;
          const draw = pop => drawByte(api, st.byte, { pop, label: '= ' + st.byte });
          onClick(api, id => { st.byte ^= 1 << (7 - +id); draw(+id); api.refresh(); if (st.byte === 90) api.check('z'); if (st.byte === 55) api.check('seven'); });
          draw();
        },
        code: st => ({ title: 'Four programs read the same byte', lines: [`bits = <span class="n">${bitsOf(st.byte).join('')}</span>`, '', `as a number  → <span class="n">${st.byte}</span>`, `as a letter  → <span class="s">${st.byte >= 32 && st.byte < 127 ? "'" + String.fromCharCode(st.byte) + "'" : '(not printable)'}</span>`, `as pixels    → ${bitsOf(st.byte).map(b => b ? '█' : '·').join('')}`, `as grey      → <span class="n">${Math.round(st.byte / 2.55)}%</span> brightness`], hl: [2, 3, 4, 5] }),
        panel: st => ({ title: 'Readings', rows: [{ k: 'Number', v: st.byte }, { k: 'Letter', v: st.byte >= 32 && st.byte < 127 ? String.fromCharCode(st.byte).replace('<', '&lt;') : '—', hl: true }, { k: 'Pixels', v: `<span class="pxrow">${bitsOf(st.byte).map(b => b ? '■' : '□').join('')}</span>` }, { k: 'Grey', v: `<span class="swatch" style="background:rgb(${st.byte},${st.byte},${st.byte})"></span>` }] }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Check yourself', tag: 'Quiz',
        body: `<p>Four questions to finish the lesson.</p>`,
        tasks: [['quiz', 'Answer all 4 correctly']],
        quiz: [
          { q: 'If <code>A</code> = 65, what is <code>C</code>?', o: ['66', '67', '68', '99'], a: 1, why: 'A, B, C → 65, 66, 67.' },
          { q: 'How many bytes does an 8×8 black-and-white image need?', o: ['1', '8', '64', '512'], a: 1, why: '64 pixels × 1 bit = 64 bits = 8 bytes.' },
          { q: 'In 24-bit colour, how many bits describe the red part?', o: ['1', '3', '8', '24'], a: 2, why: '8 bits each for red, green and blue.' },
          { q: 'What does the byte <code>01000001</code> mean?', o: ['Always the letter A', 'Always 65', 'Whatever the program reading it decides', 'Nothing, it is an error'], a: 2, why: 'Meaning is an agreement laid on top of the bits.' },
        ],
        scene(api) { drawPixels(api, PRESETS.heart, -1, false); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'ASCII / Unicode', sub: 'letters → numbers', v: 'A = 65' }, { k: 'Pixels', sub: 'images → grids', v: '1 row = 1 byte' }, { k: 'RGB', sub: '3 bytes per colour', v: '16.7 M' }, { k: 'Meaning', sub: 'decided by the reader', v: '🔑' }],
          foot: 'Next up: what <b>is</b> a switch inside a chip? Meet the transistor.' }),
      },
    ],
  });
})();
