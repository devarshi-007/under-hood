// Lesson · Security & Exploits (conceptual and defensive)
(() => {
  const css = document.createElement('style');
  css.textContent = `#stage.security-still svg.scene{animation:none}
    svg .box.security-bad .ft{fill:var(--bad)} svg .box.security-bad .fr{fill:color-mix(in srgb,var(--bad) 70%,#000)}
    svg .box.security-can .ft{fill:#3ccf6e} svg .box.security-can .fr{fill:#1f8f4a}
    svg .box.security-ret .ft{fill:#7c6cf0} svg .box.security-ret .fr{fill:#4b3fb3}
    svg .box.security-fp .ft{fill:#9aa3b5} svg .box.security-fp .fr{fill:#5d6577}
    svg .box.security-ok .ft{fill:var(--accent)}
    svg polyline.security-link{fill:none;stroke:var(--bad);stroke-width:4;stroke-dasharray:8 6;animation:flow .5s linear infinite}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const put = (api, html) => { if (api.stage.dataset.drawn) api.stage.classList.add('security-still'); api.stage.dataset.drawn = 1; api.svg(html); };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const hex2 = b => b.toString(16).padStart(2, '0');
  const tint = (c, html) => `<g style="--tint:${c}">${html}</g>`;

  // ---------- SHA-256 (a real, tiny implementation) ----------
  const K = [], H0 = [];
  (() => { let n = 2, c = 0; const isP = k => { for (let i = 2; i * i <= k; i++) if (k % i === 0) return false; return true; };
    while (c < 64) { if (isP(n)) { if (c < 8) H0.push((Math.pow(n, 1 / 2) % 1) * 2 ** 32 | 0); K.push((Math.pow(n, 1 / 3) % 1) * 2 ** 32 | 0); c++; } n++; } })();
  const ror = (x, n) => (x >>> n) | (x << (32 - n));
  function sha256(s) {
    const m = [...new TextEncoder().encode(s)], l = m.length * 8;
    m.push(0x80); while (m.length % 64 !== 56) m.push(0);
    for (let i = 7; i >= 0; i--) m.push(i >= 4 ? 0 : (l >>> (i * 8)) & 255);
    const H = H0.slice(), w = new Array(64);
    for (let o = 0; o < m.length; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = (m[o + 4 * i] << 24) | (m[o + 4 * i + 1] << 16) | (m[o + 4 * i + 2] << 8) | m[o + 4 * i + 3];
      for (let i = 16; i < 64; i++) { const a = w[i - 15], b = w[i - 2]; w[i] = (w[i - 16] + (ror(a, 7) ^ ror(a, 18) ^ (a >>> 3)) + w[i - 7] + (ror(b, 17) ^ ror(b, 19) ^ (b >>> 10))) | 0; }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, c, d, e, f, g, h].forEach((v, i) => H[i] = (H[i] + v) | 0);
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  const ALICE = sha256('hunter2');

  // ---------- the stack frame of greet() ----------
  // simplified 32-bit layout, lowest address at the bottom: name[0..7], (canary), saved frame pointer, return address
  const RET = [0x1a, 0x85, 0x04, 0x08], FP = [0xc8, 0xf6, 0xff, 0xbf], CAN = [0x00, 0x3f, 0xa2, 0x7c];
  function frame(input, canary) {
    const regions = [['name[0..3]', 'buf', 4], ['name[4..7]', 'buf', 4]].concat(canary ? [['canary', 'can', 4]] : []).concat([['saved frame ptr', 'fp', 4], ['return address', 'ret', 4]]);
    const orig = [0, 0, 0, 0, 0, 0, 0, 0].concat(canary ? CAN : [], FP, RET);
    const bytes = orig.slice(), wrote = new Array(orig.length).fill(false), chars = [...input].map(c => c.charCodeAt(0) & 255).concat([0]);
    chars.forEach((b, i) => { if (i < bytes.length) { bytes[i] = b; wrote[i] = true; } });
    const kindAt = i => { let o = 0; for (const r of regions) { if (i < o + r[2]) return r[1]; o += r[2]; } };
    const bad = k => bytes.some((b, i) => kindAt(i) === k && b !== orig[i]);
    const word = k => { const idx = bytes.map((_, i) => i).filter(i => kindAt(i) === k); return '0x' + idx.slice().reverse().map(i => hex2(bytes[i])).join(''); };
    return { regions, bytes, orig, wrote, kindAt, bad, word, len: input.length };
  }
  function drawFrame(api, F, o = {}) {
    Iso.reset(34); let s = Iso.box(-0.6, -0.6, -0.4, 6.4, 2.3, 0.4, { cls: 'board' });
    let i = 0;
    F.regions.forEach(([name, kind], r) => {
      const z = r * 1.08;
      for (let c = 0; c < 4; c++, i++) {
        const b = F.bytes[i], changed = b !== F.orig[i] || (kind === 'buf' && F.wrote[i]), x = c * 1.25;
        const isTerm = F.wrote[i] && b === 0 && i === F.len;
        const txt = kind === 'buf' || changed ? (isTerm ? '\\0' : b >= 32 && b < 127 ? String.fromCharCode(b) : hex2(b)) : hex2(b);
        const cls = kind === 'buf' ? (F.wrote[i] ? 'on' : '') : changed ? 'security-bad' : { can: 'security-can', fp: 'security-fp', ret: 'security-ret' }[kind];
        s += Iso.box(x, 0, z, 1.05, 1.05, 0.9, { cls: cls + (o.click ? ' click' : ''), extra: Iso.textL(x + 0.52, 1.05, z + 0.45, txt, '', 13) });
      }
      s += Iso.pill(5.6, -2.6, z + 0.45, name + (kind !== 'buf' && F.bad(kind) ? ' ✗' : ''), kind === 'buf' ? 'soft' : F.bad(kind) ? 'blink' : kind === 'ret' ? 'acc' : 'soft', 0);
    });
    s += Iso.pill(-1.75, 2.75, 0.45, '↓ low addresses', 'soft', 0) + Iso.pill(-1.75, 2.75, (F.regions.length - 1) * 1.08 + 0.45, '↑ high addresses', 'soft', 0);
    if (o.nx) s += Iso.pill(2.4, 0.5, F.regions.length * 1.08 + 0.2, 'stack: NX (no execute)', 'acc', 20);
    put(api, Iso.svg(s, 30, 600, 400));
  }
  const cCode = (fgets, canary) => ['<span class="k">void</span> greet(<span class="k">void</span>) {', '    <span class="k">char</span> name[<span class="n">8</span>];' + (canary ? '      <span class="c">// + canary</span>' : ''),
    fgets ? '    fgets(name, <span class="k">sizeof</span> name, stdin); <span class="c">// safe</span>' : '    gets(name);      <span class="c">// no length check! (gets was removed in C11)</span>',
    '    printf(<span class="s">"Hi %s\\n"</span>, name);', '}  <span class="c">// return: jump to saved address</span>'];

  // ---------- privilege ----------
  const APPS = [['tab', 'BROWSER TAB', 'sandboxed'], ['editor', 'TEXT EDITOR', 'runs as you'], ['installer', 'INSTALLER', 'runs as admin']];
  const RES = [['tabs', 'OTHER TABS'], ['photos', 'YOUR PHOTOS'], ['keys', 'SAVED PASSWORDS'], ['system', 'SYSTEM FILES']];
  const CAN_REACH = { tab: [], editor: ['photos', 'keys'], installer: ['photos', 'keys', 'system', 'tabs'] };

  // ---------- timing ----------
  const SECRET = 'CAFE', LET = 'ABCDEF';

  Course.register({
    id: 'security',
    state: () => ({ n1: 'Ada', n2: 'Ada', ret: null, def: { bounds: false, canary: false, aslr: false, nx: false }, atk: null, base: 0x08048000, pw: 'password', salt: false, cost: 10,
      who: 'editor', admin: false, guess: [0, 0, 0, 0], tries: [], ct: false }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A buffer on the stack', tag: 'Concept',
        body: `<p>Remember <a href="#/stack">the stack</a>? When a function is called, its local variables sit right next to the <b>return address</b>: where the CPU jumps back to when the function ends.</p>
               <p>Here <code>greet()</code> keeps an 8-byte <b>buffer</b> for your name. Type a short name and watch the bytes fill upward.</p>`,
        note: ['Simplified', 'We show a 32-bit layout with 4-byte addresses. On a modern 64-bit machine addresses are 8 bytes, but the picture is the same.'],
        scene(api) {
          const st = api.st;
          const draw = () => drawFrame(api, frame(st.n1, false));
          const o = api.overlay(`<input class="sinput" id="n1" maxlength="7" value="${esc(st.n1)}" placeholder="your name" autocomplete="off">`, 'bottom');
          o.querySelector('#n1').oninput = e => { st.n1 = e.target.value; draw(); api.refresh(); };
          draw();
        },
        code: () => ({ title: 'The C code', lines: cCode(false, false), hl: [1] }),
        panel: st => { const F = frame(st.n1, false); return { title: 'greet()\'s stack frame', rows: [{ k: 'name', sub: '8 bytes', v: `"${esc(st.n1)}"`, hl: true }, { k: 'Bytes used', sub: 'letters + \\0 end marker', v: st.n1.length + 1 + ' / 8' }, { k: 'Saved frame ptr', v: F.word('fp') }, { k: 'Return address', sub: 'back into main()', v: F.word('ret') }],
          foot: 'C strings end with a zero byte (<code>\\0</code>), so 8 bytes hold at most 7 letters.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Too many characters', tag: 'Play',
        body: `<p><code>gets()</code> copies <b>whatever you type</b>, with no idea the buffer is only 8 bytes. Extra characters keep climbing and <b>overwrite the return address</b>. That's a <b>buffer overflow</b>.</p>
               <p>Type a long name (try 16 A's), then press return.</p>`,
        note: ['Why it matters', 'If an attacker controls those bytes, they choose where the CPU "returns" to. In 1988 the <b>Morris worm</b> spread across the early internet partly by overflowing a buffer filled by <code>gets()</code>.'],
        scene(api) {
          const st = api.st;
          const draw = () => drawFrame(api, frame(st.n2, false));
          const o = api.overlay(`<input class="sinput" id="n2" maxlength="20" value="${esc(st.n2)}" placeholder="type a long name" autocomplete="off"><button class="sbtn" id="aa">16 × A</button><button class="sbtn pri" id="rt">⏎ return from greet()</button>`, 'bottom');
          const inp = o.querySelector('#n2');
          inp.oninput = () => { st.n2 = inp.value; st.ret = null; draw(); api.refresh(); };
          o.querySelector('#aa').onclick = () => { st.n2 = inp.value = 'AAAAAAAAAAAAAAAA'; st.ret = null; draw(); api.refresh(); };
          o.querySelector('#rt').onclick = () => {
            const F = frame(st.n2, false);
            if (F.bad('ret')) { st.ret = 'crash'; api.toast(`💥 Segmentation fault: CPU jumped to <b>${F.word('ret')}</b>`); }
            else if (F.bad('fp')) { st.ret = 'fp'; api.toast('⚠️ Returned, but the saved frame pointer is damaged'); }
            else { st.ret = 'ok'; api.toast('✅ Returned safely to main()'); }
            api.refresh();
          };
          draw();
        },
        code: st => ({ title: 'The C code', lines: cCode(false, false), hl: st.ret === 'crash' ? [4] : [2] }),
        panel: st => { const F = frame(st.n2, false); return { title: 'After gets()', rows: [{ k: 'Characters typed', v: st.n2.length }, { k: 'Buffer size', v: 8 }, { k: 'Overflow', v: Math.max(0, st.n2.length + 1 - 8) + ' bytes', hl: st.n2.length >= 8 }, { k: 'Return address', v: F.word('ret'), hl: F.bad('ret') }],
          foot: F.bad('ret') ? `Letters became an address: <code>A</code> is byte 0x41, so "AAAA" reads as <b>0x41414141</b>. Nothing lives there, so the program crashes.` : 'Every byte past the eighth spills into the next slot up.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Layers of defence', tag: 'Play',
        body: `<p>Modern systems stack several defences. <b>Bounds checks</b> stop the overflow at the source. A <b>stack canary</b> is a random value that's checked before returning. <b>ASLR</b> shuffles addresses every run so guesses miss. A <b>non-executable stack</b> refuses to run code stored there.</p>
               <p>Switch defences on and off, then launch the overflow.</p>`,
        note: ['Canary', 'Named after canaries miners carried: if the bird stopped singing, get out. glibc\'s message is real: <code>*** stack smashing detected ***</code>.'],
        scene(api) {
          const st = api.st, D = st.def;
          const payload = () => D.bounds ? 'AAAAAAA' : 'A'.repeat(D.canary ? 16 : 12) + 'BBBB';
          const draw = () => drawFrame(api, frame(st.atk ? payload() : 'Ada', D.canary), { nx: D.nx });
          const names = { bounds: 'Bounds', canary: 'Canary', aslr: 'ASLR', nx: 'No-exec' };
          const o = api.overlay(Object.keys(names).map(k => `<button class="sbtn ${D[k] ? 'pri' : ''}" data-d="${k}">${D[k] ? '🛡' : '○'} ${names[k]}</button>`).join('') + `<button class="sbtn" id="atk" style="border-color:var(--bad)">💣 Overflow</button>`, 'bottom');
          o.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const k = b.dataset.d; D[k] = !D[k]; b.classList.toggle('pri', D[k]); b.textContent = (D[k] ? '🛡 ' : '○ ') + names[k]; st.atk = null; draw(); api.refresh(); });
          o.querySelector('#atk').onclick = () => {
            if (D.aslr) st.base = 0x08048000 + (Math.floor(Math.random() * 4096) << 12);
            const F = frame(payload(), D.canary);
            let r;
            if (D.bounds) r = ['ok', '🛡 fgets stopped at 7 characters. Nothing overflowed'];
            else if (D.canary && F.bad('can')) r = ['smash', '🛡 *** stack smashing detected ***: program stopped safely'];
            else if (D.aslr) r = ['crash', '🛡 ASLR: the guessed address was wrong, so the attack crashed instead'];
            else if (D.nx) r = ['crash', '🛡 NX: the stack is not executable, so the injected bytes can\'t run'];
            else r = ['pwn', '😈 No defences: the CPU "returned" wherever the attacker chose'];
            st.atk = r[0]; draw(); api.refresh(); api.toast(r[1]);
          };
          draw();
        },
        code: st => { const D = st.def; return { title: D.canary ? 'What the compiler adds' : 'The C code', lines: D.canary ? ['greet:', '    canary = <span class="n">random()</span>   <span class="c">// at program start</span>', '    <span class="c">// ...function body...</span>', '    <span class="k">if</span> (frame.canary != canary)', '        abort(<span class="s">"stack smashing detected"</span>);', '    <span class="k">return</span>'] : cCode(D.bounds, false),
          hl: D.canary ? (st.atk === 'smash' ? [3, 4] : [1]) : [2] }; },
        panel: st => { const D = st.def, on = Object.values(D).filter(Boolean).length; return { title: 'Defences', rows: [
          { k: 'Bounds check', sub: 'fgets instead of gets', v: D.bounds ? 'on' : 'off', hl: D.bounds }, { k: 'Stack canary', sub: 'gcc -fstack-protector', v: D.canary ? 'on' : 'off', hl: D.canary },
          { k: 'ASLR', sub: 'program loaded at', v: D.aslr ? '0x' + st.base.toString(16).padStart(8, '0') : '0x08048000', hl: D.aslr }, { k: 'No-exec stack', sub: 'NX / DEP bit', v: D.nx ? 'on' : 'off', hl: D.nx }],
          foot: `Last attack: <b>${{ ok: 'blocked at input', smash: 'caught by the canary', crash: 'crashed, not hijacked', pwn: 'hijacked!' }[st.atk] || '–'}</b>. ${on} of 4 defences on. Real systems use all four at once.` }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Never store the password', tag: 'Play',
        body: `<p>A website shouldn't store your password at all. It stores a <b>hash</b>: a fingerprint made by a one-way function like <b>SHA-256</b>. At login it hashes what you type and compares fingerprints.</p>
               <p>Type below. Change one letter and the whole fingerprint changes. Can you log in as Alice?</p>`,
        note: ['Real breach', 'In 2009 the RockYou site was hacked and <b>32 million</b> passwords leaked in plain text. Attackers still use that list today to guess passwords.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const h = sha256(st.pw), ok = h === ALICE;
            Iso.reset(30); let s = Iso.box(-0.5, -0.5, -0.4, 9.4, 4.9, 0.4, { cls: 'board' });
            for (let i = 0; i < 32; i++) {
              const b = parseInt(h.substr(i * 2, 2), 16), x = (i % 8) * 1.1, y = Math.floor(i / 8) * 1.1;
              s += tint(`hsl(${Math.round(b / 255 * 300)},70%,55%)`, Iso.box(x, y, 0, 0.95, 0.95, 0.2 + b / 255 * 1.6, { cls: 'tint', extra: Iso.textL(x + 0.47, y + 0.95, 0.12, hex2(b), '', 9) }));
            }
            s += Iso.pill(4.3, 2.1, 1.9, ok ? '✅ matches Alice\'s stored hash' : 'SHA-256 fingerprint: 32 bytes', ok ? 'acc' : 'soft', 60);
            put(api, Iso.svg(s, 30, 600, 380));
          };
          const o = api.overlay(`<input class="sinput" id="pw" value="${esc(st.pw)}" placeholder="type a password" autocomplete="off" spellcheck="false">`, 'bottom');
          o.querySelector('#pw').oninput = e => { st.pw = e.target.value; draw(); api.refresh(); if (sha256(st.pw) === ALICE) api.toast('🔓 Logged in as Alice: hunter2 is a famously bad password'); };
          draw();
        },
        code: st => { const h = sha256(st.pw); return { title: 'The users table', lines: ['<span class="c">-- what the database actually stores</span>', 'user   │ password_hash', `alice  │ <span class="n">${ALICE.slice(0, 32)}…</span>`, '', '<span class="c">-- login check</span>', `sha256(<span class="s">"${esc(st.pw.slice(0, 14))}"</span>)`, `     = <span class="n">${h.slice(0, 32)}…</span>`, h === ALICE ? '<span class="k">match → logged in</span>' : '<span class="c">no match → wrong password</span>'], hl: [6, 7] }; },
        panel: st => ({ title: 'Hashing', rows: [{ k: 'You typed', v: esc(st.pw).slice(0, 16) || '…' }, { k: 'Fingerprint', v: sha256(st.pw).slice(0, 12) + '…', hl: true }, { k: 'Matches Alice', v: sha256(st.pw) === ALICE ? 'yes' : 'no' }],
          foot: 'Hint: one of the internet\'s most famous jokes is about a password made of a hunting word and a number.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'Salt and slow hashing', tag: 'Deep dive',
        body: `<p>Hashes alone have two weaknesses. People pick the <b>same passwords</b>, so identical hashes stand out. And SHA-256 is <b>fast</b>, so stolen hashes can be guessed by the billion.</p>
               <p>Fixes: add a random <b>salt</b> per user, and use a deliberately <b>slow</b> hash like bcrypt or Argon2. Try both.</p>`,
        note: ['Numbers', 'One high-end GPU can try roughly <b>20 billion</b> SHA-256 guesses per second, but only a few thousand bcrypt guesses at a typical work factor.'],
        scene(api) {
          const st = api.st;
          const users = [['bob', 'qx7Rk2'], ['carol', 'M9pLw4']];
          const draw = () => {
            Iso.reset(28); let s = '';
            users.forEach(([u, salt], r) => {
              const h = sha256((st.salt ? salt : '') + 'sunshine'), y = r * 2.2;
              s += Iso.box(-2.6, y - 0.3, -0.35, 16.4, 1.6, 0.35, { cls: 'board' });
              s += Iso.box(-2.3, y, 0, 1.9, 1, 0.8, { cls: 'plain', extra: Iso.textL(-1.35, y + 1, 0.4, u.toUpperCase(), '', 11) });
              for (let i = 0; i < 16; i++) { const b = parseInt(h.substr(i * 2, 2), 16); s += tint(`hsl(${Math.round(b / 255 * 300)},70%,55%)`, Iso.box(i * 0.85, y + 0.1, 0, 0.72, 0.8, 0.2 + b / 255, { cls: 'tint' })); }
            });
            s += Iso.pill(6.5, 1.6, 1.4, st.salt ? 'same password, different hashes ✓' : 'same hash! an attacker sees they match', st.salt ? 'acc' : 'on', 40);
            put(api, Iso.svg(s, 30, 600, 340));
          };
          const o = api.overlay(`<button class="sbtn ${st.salt ? 'pri' : ''}" id="sl">🧂 Salt: ${st.salt ? 'on' : 'off'}</button><span class="slider">bcrypt work factor <input type="range" id="cf" min="4" max="14" value="${st.cost}"><b>${st.cost}</b></span>`, 'bottom');
          o.querySelector('#sl').onclick = e => { st.salt = !st.salt; e.target.classList.toggle('pri', st.salt); e.target.textContent = '🧂 Salt: ' + (st.salt ? 'on' : 'off'); draw(); api.refresh(); };
          o.querySelector('#cf').oninput = e => { st.cost = +e.target.value; e.target.nextElementSibling.textContent = st.cost; api.refresh(); };
          draw();
        },
        code: st => ({ title: 'Storing a password properly (Python)', lines: ['<span class="k">import</span> bcrypt', '', '<span class="c"># bcrypt makes a random salt and builds it into the result</span>', `h = bcrypt.hashpw(pw, bcrypt.gensalt(rounds=<span class="n">${st.cost}</span>))`, '', '<span class="c"># later, at login:</span>', 'bcrypt.checkpw(typed, h)   <span class="c"># True / False</span>'], hl: [3] }),
        panel: st => {
          const sha = 2e10, bc = 184000 / 2 ** (st.cost - 5), space = 26 ** 8;
          const fmt = s => s < 60 ? s.toFixed(0) + ' s' : s < 3600 ? (s / 60).toFixed(0) + ' min' : s < 86400 * 2 ? (s / 3600).toFixed(0) + ' h' : s < 86400 * 365 * 2 ? (s / 86400).toFixed(0) + ' days' : (s / 86400 / 365).toFixed(0) + ' years';
          return { title: 'Guessing every 8-letter password', rows: [{ k: 'SHA-256', sub: '~20 billion guesses/s', v: fmt(space / sha) }, { k: `bcrypt, factor ${st.cost}`, sub: Math.round(bc).toLocaleString('en-US') + ' guesses/s', v: fmt(space / bc), hl: true }],
            foot: 'Each +1 on the work factor doubles the time, for the attacker and for the real login (a few milliseconds is fine for a human).' };
        },
      },
      // 6 ─────────────────────────────
      {
        title: 'Least privilege', tag: 'Concept',
        body: `<p>Bugs will always exist, so systems also limit the <b>damage</b>. Each program runs with only the permissions it needs. The CPU itself enforces a wall between <b>user mode</b> and the <b>kernel</b> (remember <a href="#/os">the operating system</a>?).</p>
               <p>Pick a program and pretend an attacker has taken it over. What can it reach?</p>`,
        note: ['Sandboxes', 'Modern browsers run each site in its own locked-down process. A bug in one tab can\'t simply read your files or your other tabs.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.4, 13.4, 8.2, 0.4, { cls: 'board' });
            const who = st.admin && st.who !== 'tab' ? 'installer' : st.who, reach = CAN_REACH[who];
            const ap = i => [1.0 + i * 4.2, 0.8], rp = i => [0.2 + i * 3.25, 5.6];
            RES.forEach(([k], i) => { if (reach.includes(k)) s += Iso.line([[ap(APPS.findIndex(a => a[0] === st.who))[0] + 1.2, 2.4, 0.05], [rp(i)[0] + 1.4, 5.6, 0.05]], 'security-link'); });
            APPS.forEach(([k, lab, sub], i) => { const [x, y] = ap(i), sel = st.who === k; s += Iso.box(x, y, 0, 2.4, 1.6, sel ? 1.3 : 0.8, { cls: 'click ' + (sel ? 'security-bad' : ''), id: k, extra: Iso.textL(x + 1.2, y + 1.6, sel ? 0.65 : 0.4, lab, '', 10) }); });
            RES.forEach(([k, lab], i) => { const [x, y] = rp(i), hit = reach.includes(k); s += Iso.box(x, y, 0, 2.8, 1.2, hit ? 0.9 : 0.5, { cls: hit ? 'security-bad' : 'security-ok', extra: Iso.textL(x + 1.4, y + 1.2, hit ? 0.45 : 0.25, lab, '', 9.5) }); });
            s += Iso.pill(12.3, -0.3, 0, reach.length ? `attacker reaches ${reach.length} of 4` : 'sandbox: reaches nothing else ✓', reach.length ? 'on' : 'acc', 0);
            put(api, Iso.svg(s, 30, 600, 380));
          };
          onClick(api, id => { st.who = id; draw(); api.refresh(); });
          const o = api.overlay(APPS.map(([k, lab]) => `<button class="sbtn ${st.who === k ? 'pri' : ''}" data-w="${k}">😈 ${lab.toLowerCase()}</button>`).join('') + `<button class="sbtn" id="adm">${st.admin ? '⚠ editor runs as admin' : 'editor runs as you'}</button>`, 'bottom');
          o.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { st.who = b.dataset.w; o.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          o.querySelector('#adm').onclick = e => { st.admin = !st.admin; e.target.textContent = st.admin ? '⚠ editor runs as admin' : 'editor runs as you'; draw(); api.refresh(); if (st.admin && st.who === 'editor') api.toast('⚠ Same bug, far bigger damage: never run everyday apps as admin'); };
          draw();
        },
        code: st => ({ title: 'Who is each process? (Linux)', lines: ['$ ps -o user,comm', 'USER     COMMAND', `${st.admin ? 'root ' : 'you  '}    editor`, 'you      chrome --type=renderer  <span class="c"># sandboxed</span>', 'root     installer', '', '<span class="c"># the kernel checks every file access:</span>', '<span class="c"># open("/etc/shadow") as you → Permission denied</span>'], hl: [{ tab: 3, editor: 2, installer: 4 }[st.who]] }),
        panel: st => { const who = st.admin && st.who !== 'tab' ? 'installer' : st.who, reach = CAN_REACH[who]; return { title: 'Blast radius', rows: RES.map(([k, lab]) => ({ k: lab.toLowerCase(), v: reach.includes(k) ? 'exposed' : 'safe', hl: reach.includes(k) })) }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Side channels', tag: 'Deep dive',
        body: `<p>Sometimes a program leaks secrets without any bug in its logic, through <b>timing</b>. This checker compares a code letter by letter and <b>stops at the first wrong one</b>, so a better guess takes slightly longer.</p>
               <p>Click the wheels to set a guess and check it. Watch the times, then switch on the fix.</p>`,
        note: ['Spectre (2018)', 'The same idea at CPU level. Speculative execution (remember <a href="#/modern">modern CPU tricks</a>?) can touch secret data and leave traces in the <b>cache</b>, which an attacker detects by timing memory reads. It took fixes in chips, operating systems and browsers.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.4, 14.2, 7.2, 0.4, { cls: 'board' });
            s += Iso.textT(9.6, 1.9, 0, 'response time per guess', 'dark', 12) + Iso.textT(2.6, 5.95, 0, 'click the wheels', 'dark', 12);
            st.tries.slice(-8).forEach((t, i) => {
              const h = t.us / 25, x = 6.2 + i * 0.95;
              s += Iso.box(x, 0.4, 0, 0.75, 0.75, h, { cls: t.ok ? 'security-ok' : t.ct ? 'security-fp' : 'on', extra: Iso.textL(x + 0.37, 1.15, 0.25, t.g, '', 7) });
            });
            st.guess.forEach((g, i) => s += Iso.box(i * 1.5, 4.1, 0, 1.2, 1.2, 1.2, { cls: 'click plain', id: 'w' + i, extra: Iso.textL(i * 1.5 + 0.6, 5.3, 0.6, LET[g], 'big', 22) }));
            put(api, Iso.svg(s, 30, 600, 360));
          };
          const check = () => {
            const g = st.guess.map(i => LET[i]).join(''); let k = 0; while (k < 4 && g[k] === SECRET[k]) k++;
            const us = st.ct ? 20 + 60 + Math.random() * 3 : 20 + k * 15 + Math.random() * 3;
            st.tries.push({ g, us, ok: k === 4, ct: st.ct, k }); draw(); api.refresh();
            if (k === 4) api.toast('🔓 Cracked it by timing alone!');
          };
          onClick(api, id => { const i = +id.slice(1); st.guess[i] = (st.guess[i] + 1) % 6; draw(); api.refresh(); });
          const o = api.overlay(`<button class="sbtn pri" id="ck">⏱ Check guess</button><button class="sbtn ${st.ct ? 'pri' : ''}" id="ct">${st.ct ? '🛡 constant-time: on' : 'constant-time: off'}</button><button class="sbtn" id="cl">Clear</button>`, 'bottom');
          o.querySelector('#ck').onclick = check;
          o.querySelector('#ct').onclick = e => { st.ct = !st.ct; e.target.classList.toggle('pri', st.ct); e.target.textContent = st.ct ? '🛡 constant-time: on' : 'constant-time: off'; api.refresh(); };
          o.querySelector('#cl').onclick = () => { st.tries = []; draw(); api.refresh(); };
          draw();
        },
        code: st => ({ title: st.ct ? 'The fix: always check everything' : 'The leaky checker', lines: st.ct
          ? ['<span class="k">def</span> check(guess, secret):', '    diff = <span class="n">0</span>', '    <span class="k">for</span> a, b <span class="k">in</span> zip(guess, secret):', '        diff |= ord(a) ^ ord(b)   <span class="c"># never stops early</span>', '    <span class="k">return</span> diff == <span class="n">0</span>', '', '<span class="c"># Python: hmac.compare_digest(a, b)</span>']
          : ['<span class="k">def</span> check(guess, secret):', '    <span class="k">for</span> a, b <span class="k">in</span> zip(guess, secret):', '        <span class="k">if</span> a != b:', '            <span class="k">return</span> False   <span class="c"># exits early: leaks time!</span>', '    <span class="k">return</span> True'], hl: st.ct ? [3] : [2, 3] }),
        panel: st => { const t = st.tries[st.tries.length - 1]; return { title: 'Last check', rows: [{ k: 'Guess', v: t ? t.g : '–' }, { k: 'Time', sub: 'simulated', v: t ? t.us.toFixed(1) + ' µs' : '–', hl: true }, { k: 'Letters right', sub: 'the attacker can\'t see this…', v: t ? (t.ct ? '?' : '…but time says ' + t.k) : '–' }],
          foot: 'Trick: change only the first wheel until the time jumps, then move on to the second.' }; },
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Overflows, hashes, privilege and side channels: security is about assuming something will go wrong and limiting the damage. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'In a classic stack buffer overflow, what gets overwritten that lets an attacker redirect the program?', o: ['The keyboard buffer', 'The return address', 'The program counter register directly', 'The hard drive'], a: 1, why: 'The return address sits above the buffer on the stack.' },
          { q: 'Why do sites store password hashes instead of passwords?', o: ['Hashes are shorter', 'A stolen database doesn\'t directly reveal anyone\'s password', 'Hashes load faster', 'It\'s required by HTTP'], a: 1, why: 'Hashes are one-way: you can check a password against one, but not read it back.' },
          { q: 'What does a stack canary do?', o: ['Encrypts the stack', 'Detects that the stack was overwritten before the function returns', 'Makes the stack bigger', 'Shuffles addresses'], a: 1, why: 'A random value guards the return address; if it changed, the program stops.' },
        ],
        scene(api) { drawFrame(api, frame('Ada', true), { nx: true }); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Buffer overflow', sub: 'input past the end', v: 'gets()' }, { k: 'Defences', sub: 'bounds, canary, ASLR, NX', v: '🛡×4' }, { k: 'Password hashes', sub: 'salted + slow', v: 'bcrypt' }, { k: 'Least privilege', sub: 'limit the blast radius', v: 'sandbox' }, { k: 'Side channels', sub: 'timing leaks', v: 'Spectre' }],
          foot: 'Next up, the grand finale: follow <b>one keypress</b> through the whole machine.' }),
      },
    ],
  });
  Course.lessons.security.steps.forEach(S => { if (!S.code) return; const f = S.code; S.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; });
})();
