// ── TINY-8: the course's shared toy CPU (simulator + isometric board) ──
// Defined in a guarded block so fetch / assembly / branches each work whatever the load order.
window.Tiny8 = window.Tiny8 || (() => {
  const OPS = ['HLT', 'LDA', 'LDB', 'ADD', 'SUB', 'STA', 'LDI', 'JMP', 'JZ', 'JC', 'OUT'];
  const ARG = [0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0];
  const MEAN = ['stop', 'A ← mem[a]', 'B ← mem[a]', 'A ← A + B', 'A ← A − B', 'mem[a] ← A', 'A ← n', 'PC ← a', 'if Z: PC ← a', 'if C: PC ← a', 'show A'];
  const hex = (v, n = 2) => (v >>> 0).toString(16).toUpperCase().padStart(n, '0');
  const bin = (v, n = 8) => (v >>> 0).toString(2).padStart(n, '0');
  const dis = b => { const op = b >> 4, n = b & 15; return op > 10 ? '???' : OPS[op] + (ARG[op] ? ' ' + n : ''); };
  const enc = (op, n = 0) => ((op & 15) << 4) | (ARG[op] ? n & 15 : 0);
  function asm(line) {
    const m = String(line).trim().toUpperCase().match(/^([A-Z]+)(?:\s+(\d+))?$/); if (!m) return null;
    const op = OPS.indexOf(m[1]); if (op < 0) return null;
    if (!!ARG[op] !== (m[2] != null)) return null;
    const n = +(m[2] || 0); return n > 15 ? null : enc(op, n);
  }

  const css = document.createElement('style');
  css.textContent = `svg .box.t8pc .ft{fill:var(--accent)} svg .box.t8data .fl{fill:#38456a} svg .box.t8sel .ft{fill:#8fd8cf}
    svg .box.t8disp .fl{fill:#0d1f1b} svg .ftxt.t8lcd{fill:#4ff0c0} svg .ftxt.t8lbl{fill:var(--ink3);font-family:var(--sans);letter-spacing:.12em}
    svg .t8arc{fill:none;stroke:var(--on);stroke-width:4;stroke-linecap:round;stroke-dasharray:9 7;animation:flow .5s linear infinite}
    svg .t8arc.t8jmp{stroke:var(--accent)}
    svg .t8pk rect{fill:var(--on);stroke:var(--stroke);stroke-width:1.5} svg .t8pk text{fill:#2a1d00;font:700 12px var(--mono)}
    svg .t8pk.t8jmp rect{fill:var(--accent)} svg .t8pk.t8jmp text{fill:#fff}
    #stage svg.scene.t8still{animation:none} .t8spd input{width:72px}
    .t8mini{border:1px solid var(--line);background:var(--panel2);border-radius:7px;padding:1px 8px;font:700 14px var(--mono);cursor:pointer;color:var(--ink)} .t8mini:hover{border-color:var(--accent)}
    .t8cap{position:absolute;top:12px;left:50%;transform:translateX(-50%);max-width:92%;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:7px 14px;font-size:13.5px;box-shadow:0 2px 0 var(--line);text-align:center;z-index:1;pointer-events:none}
    .t8cap .t8st{font:800 10.5px var(--mono);letter-spacing:.12em;padding:2px 6px;border-radius:5px;margin-right:8px;background:var(--accent-soft);color:var(--accent-ink)}
    .t8cap .t8st.ex{background:var(--on-soft);color:#9a6200} :root[data-theme=dark] .t8cap .t8st.ex{color:var(--on)}`;
  document.head.appendChild(css);

  function make(mem, data = []) {
    const p = { init: Array.from({ length: 16 }, (_, i) => (mem[i] || 0) & 255), data: new Set(data) };
    return reset(p);
  }
  function reset(p) {
    return Object.assign(p, { mem: p.init.slice(), pc: 0, ir: 0, a: 0, b: 0, Z: 0, C: 0, out: null, outs: [], halted: false, ph: 0,
      act: [], flows: [], msg: 'Ready. Press <b>Step</b> or <b>Run</b>.', stage: '', cyc: 0, changed: -1, jump: null, sig: [], last: -1 });
  }
  function load(p, mem, data = []) { p.init = Array.from({ length: 16 }, (_, i) => (mem[i] || 0) & 255); p.data = new Set(data); return reset(p); }

  // one micro-step of the cycle: 0 PC→address, 1 memory→IR, 2 PC+1, 3 decode, 4 execute
  function micro(p) {
    if (p.halted) return p;
    p.act = []; p.flows = []; p.changed = -1; p.jump = null;
    const ph = p.ph;
    if (ph === 0) { p.last = p.pc; p.stage = 'FETCH'; p.act = ['pc', 'm' + p.pc]; p.flows = [{ f: 'pc', t: 'm' + p.pc, v: '#' + p.pc }]; p.sig = ['PC_OUT']; p.msg = `The PC holds <b>${p.pc}</b>, so it puts address ${p.pc} on the address bus.`; }
    else if (ph === 1) { p.ir = p.mem[p.pc]; p.act = ['m' + p.pc, 'ir']; p.flows = [{ f: 'm' + p.pc, t: 'ir', v: hex(p.ir) }]; p.sig = ['MEM_READ', 'IR_LOAD']; p.msg = `Memory cell ${p.pc} sends its byte <b>${hex(p.ir)}</b> (${dis(p.ir)}) into the IR.`; }
    else if (ph === 2) { p.pc = (p.pc + 1) & 15; p.act = ['pc']; p.sig = ['PC_INC']; p.msg = `PC + 1 → <b>${p.pc}</b>. It already points at the next instruction.`; }
    else if (ph === 3) { const op = p.ir >> 4; p.stage = 'DECODE'; p.act = ['ir', 'cu']; p.flows = [{ f: 'ir', t: 'cu', v: bin(op, 4) }]; p.sig = ['DECODE']; p.msg = `Opcode <b>${bin(op, 4)}</b> = <b>${OPS[op] || '???'}</b>${ARG[op] ? `, operand <b>${p.ir & 15}</b>` : ''}: ${MEAN[op] || 'unknown'}.`; }
    else { p.stage = 'EXECUTE'; exec(p); }
    p.ph = (ph + 1) % 5; if (p.ph === 0) p.cyc++;
    return p;
  }
  function jump(p, n, ok, name, flag) {
    if (ok) { p.jump = { from: p.last, to: n }; p.pc = n; p.act = ['ir', 'pc'].concat(flag ? [flag] : []); p.flows = [{ f: 'ir', t: 'pc', v: n }]; p.sig = ['IR_OUT', 'PC_LOAD']; p.msg = `<b>${name}</b>: jump! The PC is overwritten with <b>${n}</b>.`; }
    else { p.act = ['cu', flag]; p.sig = []; p.msg = `<b>${name}</b>: flag ${flag.toUpperCase()} is 0, so no jump. The PC stays at ${p.pc}.`; }
  }
  function exec(p) {
    const op = p.ir >> 4, n = p.ir & 15, M = 'm' + n;
    const res = r => { p.a = r & 255; p.Z = p.a === 0 ? 1 : 0; };
    switch (op) {
      case 0: p.halted = true; p.act = ['cu']; p.sig = ['HALT']; p.msg = '<b>HLT</b>: the control unit stops the clock. Program finished.'; break;
      case 1: p.a = p.mem[n]; p.act = [M, 'a']; p.flows = [{ f: M, t: 'a', v: p.a }]; p.sig = ['MEM_READ', 'A_LOAD']; p.msg = `<b>LDA ${n}</b>: cell ${n} holds ${p.a}, copied into A.`; break;
      case 2: p.b = p.mem[n]; p.act = [M, 'b']; p.flows = [{ f: M, t: 'b', v: p.b }]; p.sig = ['MEM_READ', 'B_LOAD']; p.msg = `<b>LDB ${n}</b>: cell ${n} holds ${p.b}, copied into B.`; break;
      case 3: { const a0 = p.a, r = p.a + p.b; p.C = r > 255 ? 1 : 0; res(r); p.act = ['a', 'b', 'alu', 'z', 'c']; p.flows = [{ f: 'alu', t: 'a', v: p.a }]; p.sig = ['ALU_ADD', 'A_LOAD', 'FLAGS']; p.msg = `<b>ADD</b>: the ALU computes ${a0} + ${p.b} = <b>${p.a}</b>${p.C ? ' (overflow, carry set)' : ''}.`; break; }
      case 4: { const a0 = p.a, r = p.a - p.b; p.C = r < 0 ? 1 : 0; res(r); p.act = ['a', 'b', 'alu', 'z', 'c']; p.flows = [{ f: 'alu', t: 'a', v: p.a }]; p.sig = ['ALU_SUB', 'A_LOAD', 'FLAGS']; p.msg = `<b>SUB</b>: ${a0} − ${p.b} = <b>${p.a}</b>${p.C ? ' (went below 0, carry/borrow set)' : ''}${p.Z ? ', zero flag set' : ''}.`; break; }
      case 5: p.mem[n] = p.a; p.changed = n; p.act = ['a', M]; p.flows = [{ f: 'a', t: M, v: p.a }]; p.sig = ['A_OUT', 'MEM_WRITE']; p.msg = `<b>STA ${n}</b>: A (${p.a}) is written into cell ${n}.`; break;
      case 6: p.a = n; p.act = ['ir', 'a']; p.flows = [{ f: 'ir', t: 'a', v: n }]; p.sig = ['IR_OUT', 'A_LOAD']; p.msg = `<b>LDI ${n}</b>: the number ${n} comes straight from the instruction into A.`; break;
      case 7: jump(p, n, true, 'JMP ' + n); break;
      case 8: jump(p, n, p.Z, 'JZ ' + n, 'z'); break;
      case 9: jump(p, n, p.C, 'JC ' + n, 'c'); break;
      case 10: p.out = p.a; p.outs.push(p.a); p.act = ['a', 'out']; p.flows = [{ f: 'a', t: 'out', v: p.a }]; p.sig = ['A_OUT', 'OUT_LOAD']; p.msg = `<b>OUT</b>: A (${p.a}) appears on the display.`; break;
      default: p.halted = true; p.act = ['cu']; p.msg = `Opcode ${bin(op, 4)} means nothing to TINY-8. It halts.`;
    }
  }
  const instr = p => { if (p.halted) return p; do micro(p); while (p.ph !== 0 && !p.halted); return p; };

  // ── board layout (world units) ──
  const L = { pc: [0, 4.7, 1.6, 1.2, .8, 'PC'], ir: [2.3, 4.7, 2.8, 1.2, .8, 'IR'], cu: [5.8, 4.7, 3.0, 1.2, 1.1, 'CONTROL'], out: [9.5, 4.7, 1.8, 1.2, 1.3, 'OUT'],
    a: [0, 7.2, 2.4, 1.2, .8, 'A'], b: [3.0, 7.2, 2.4, 1.2, .8, 'B'], alu: [6.0, 7.2, 2.6, 1.2, .9, 'ALU'], z: [9.3, 7.2, .9, 1.2, .6, 'Z'], c: [10.4, 7.2, .9, 1.2, .6, 'C'] };
  const NAMES = { pc: 'Program Counter', ir: 'Instruction Register', cu: 'Control Unit', out: 'Output display', a: 'Register A (accumulator)', b: 'Register B', alu: 'ALU', z: 'Zero flag', c: 'Carry flag' };
  function geo(p, id) {
    if (id[0] === 'm') { const k = +id.slice(1), up = k === p.pc && !p.halted ? .18 : 0; return [(k & 7) * 1.46, (k >> 3) * 1.9, .12 + up, 1.36, .9, .56]; }
    const g = L[id]; return [g[0], g[1], 0, g[2], g[3], g[4]];
  }
  const topOf = (p, id) => { const [x, y, z, w, d, h] = geo(p, id); return [x + w / 2, y + d / 2, z + h]; };

  function arc(p, f, t, v, jmp) {
    const a = topOf(p, f), b = topOf(p, t), dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const P0 = Iso.P(...a), P2 = Iso.P(...b), P1 = Iso.P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(a[2], b[2]) + 1.2 + dist * .18);
    const d = `M${P0[0].toFixed(1)},${P0[1].toFixed(1)} Q${P1[0].toFixed(1)},${P1[1].toFixed(1)} ${P2[0].toFixed(1)},${P2[1].toFixed(1)}`;
    const w = String(v).length * 8 + 14;
    return `<path class="t8arc ${jmp ? 't8jmp' : ''}" d="${d}"/>` +
      `<g class="t8pk ${jmp ? 't8jmp' : ''}"><rect x="${-w / 2}" y="-11" width="${w}" height="22" rx="6"/><text text-anchor="middle" dominant-baseline="central">${v}</text>` +
      `<animateMotion dur=".75s" fill="freeze" path="${d}" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".4 0 .2 1"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.7;1" dur="1.2s" fill="freeze"/></g>`;
  }

  // o: { U, click, sel (cell index), hi (part id to emphasise), still, cap (false hides caption) }
  function svg(p, o = {}) {
    Iso.reset(o.U || 32);
    const A = new Set(p.act.concat(o.hi ? [o.hi] : []));
    let s = Iso.box(-0.8, -0.8, -0.45, 12.9, 10.0, 0.45, { cls: 'board' });
    s += Iso.box(-0.35, -0.35, 0, 11.95, 3.55, 0.12, { cls: 'plain' });
    const ids = [...Array(16).keys()].map(k => 'm' + k).concat(Object.keys(L));
    ids.sort((u, v) => { const g = geo(p, u), h = geo(p, v); return (g[1] - h[1]) || (g[0] - h[0]); });
    const clk = o.click ? 'click ' : '';
    ids.forEach(id => {
      const [x, y, z, w, d, h] = geo(p, id);
      if (id[0] === 'm') {
        const k = +id.slice(1), isData = p.data.has(k), on = A.has(id);
        const cls = 'plain ' + clk + (on ? 'on ' : o.sel === k ? 't8sel ' : (k === p.pc && !p.halted) ? 't8pc ' : '') + (isData ? 't8data ' : '') + (p.changed === k ? 'pop' : '');
        const lab = isData ? '= ' + p.mem[k] : dis(p.mem[k]);
        s += Iso.box(x, y, z, w, d, h, { cls, id, extra: Iso.textL(x + w / 2, y + d, z + h / 2, lab, '', lab.length > 6 ? 10 : 11) + Iso.textT(x + w / 2, y + d / 2, z + h, k, 'dark', 11) });
      } else {
        const on = A.has(id) || (id === 'z' && p.Z) || (id === 'c' && p.C);
        const op = p.ir >> 4;
        const val = { pc: String(p.pc), ir: hex(p.ir) + ' · ' + dis(p.ir), cu: p.halted ? 'HALTED' : (p.stage || 'READY'), out: p.out == null ? '–' : String(p.out),
          a: String(p.a), b: String(p.b), alu: op === 3 ? 'A + B' : op === 4 ? 'A − B' : '· · ·', z: String(p.Z), c: String(p.C) }[id];
        const size = { out: 20, pc: 15, a: 15, b: 15, z: 14, c: 14, ir: 11, cu: 11, alu: 12 }[id];
        s += Iso.box(x, y, z, w, d, h, { cls: clk + (on ? 'on ' : '') + (id === 'out' ? 't8disp' : ''), id,
          extra: Iso.textL(x + w / 2, y + d, h / 2, val, id === 'out' ? 't8lcd' : '', size) + Iso.textT(x + w / 2, y + d / 2, h, L[id][5], 'dark', id === 'cu' ? 11 : 13) });
      }
    });
    s += Iso.pill(12.05, -0.25, 0, 'MEMORY', 'soft');
    if (o.flow !== false) {
      p.flows.forEach(fl => s += arc(p, fl.f, fl.t, fl.v));
      if (p.jump && p.jump.from >= 0) s += arc(p, 'm' + p.jump.from, 'm' + p.jump.to, 'jump', true);
    }
    let out = Iso.svg(s, 30, 560, 380);
    if (o.still) out = out.replace('class="scene"', 'class="scene t8still"');
    if (o.cap !== false) out += caption(p);
    return out;
  }
  const caption = p => `<div class="t8cap">${p.stage ? `<span class="t8st ${p.stage === 'EXECUTE' ? 'ex' : ''}">${p.stage}</span>` : ''}${p.msg}</div>`;

  // Step / Run / Reset / speed controls in the bottom overlay. unit: 'micro' or 'instr'
  function controls(api, p, draw, o = {}) {
    let t = null; const unit = o.unit || 'micro';
    const ov = api.overlay(`${o.pre || ''}<button class="sbtn" data-a="step">${o.stepLabel || 'Step'}</button><button class="sbtn pri" data-a="run">▶ Run</button><button class="sbtn" data-a="reset" title="Reset">${o.compact ? '↺' : '↺ Reset'}</button><span class="slider t8spd" title="speed">${o.compact ? '⏩' : 'speed'} <input type="range" min="1" max="10" value="${o.speed || 4}"></span>${o.post || ''}`, 'bottom');
    const runB = ov.querySelector('[data-a=run]'), spd = ov.querySelector('input[type=range]');
    const stop = () => { clearInterval(t); t = null; runB.textContent = '▶ Run'; };
    const tick = () => { if (p.halted) { stop(); return; } (o.tick || (unit === 'micro' ? micro : instr))(p); if (p.halted) stop(); draw(true); if (o.onTick) o.onTick(); };
    const start = () => { if (p.halted) { reset(p); draw(true); } t = setInterval(tick, (o.base || 1500) / +spd.value); runB.textContent = '⏸ Pause'; };
    ov.addEventListener('click', e => {
      const a = (e.target.closest('[data-a]') || {}).dataset?.a;
      if (a === 'step') { stop(); if (p.halted) { reset(p); draw(true); } else tick(); }
      else if (a === 'run') t ? stop() : start();
      else if (a === 'reset') { stop(); reset(p); draw(true); if (o.onReset) o.onReset(); }
    });
    spd.oninput = () => { if (t) { stop(); start(); } };
    api.onLeave(stop);
    return { ov, stop, running: () => !!t };
  }

  // assembly listing for a code panel
  function listing(p, o = {}) {
    const hi = o.hl != null ? o.hl : (p.last >= 0 ? p.last : p.pc), n = o.n || 16, lines = [], hl = [];
    for (let k = 0; k < n; k++) {
      const v = p.mem[k], d = p.data.has(k);
      if (o.skipZero && !d && v === 0 && k > (o.lastCode || 0)) continue;
      if (k === hi && !d) hl.push(lines.length);
      lines.push(`<span class="c">${String(k).padStart(2, ' ')}:</span>  <span class="n">${hex(v)}</span>  ${d ? `<span class="c">.byte ${v}</span>` : `<span class="k">${dis(v).split(' ')[0].padEnd(3, ' ')}</span> ${dis(v).split(' ')[1] || ''}`}${o.cmt && o.cmt[k] ? `  <span class="c">; ${o.cmt[k]}</span>` : ''}`);
    }
    return { lines, hl };
  }
  // the code panel lays each line out as a flex row, which drops whitespace between spans: wrap every line
  const fixCode = L => { L.steps.forEach(s => { if (s.code) { const f = s.code; s.code = st => { const r = f(st); r.lines = r.lines.map(l => `<span>${l}</span>`); return r; }; } }); return L; };
  const panel = (p, title) => ({ title: title || 'TINY-8 state', rows: [
    { k: 'PC', sub: 'next instruction', v: p.pc, hl: p.act.includes('pc') }, { k: 'IR', sub: dis(p.ir), v: bin(p.ir, 8).replace(/(.{4})/, '$1 '), hl: p.act.includes('ir') },
    { k: 'A', v: p.a, hl: p.act.includes('a') }, { k: 'B', v: p.b, hl: p.act.includes('b') },
    { k: 'Flags', sub: 'zero · carry', v: `Z=${p.Z} C=${p.C}`, hl: p.act.includes('z') }, { k: 'Output', v: p.outs.length ? p.outs.slice(-6).join(' ') : '–', hl: p.act.includes('out') }],
    foot: `Instructions finished: <b>${p.cyc}</b>${p.halted ? ' · <b>halted</b>' : ''}` });

  return { fixCode, OPS, ARG, MEAN, NAMES, hex, bin, dis, enc, asm, make, reset, load, micro, instr, exec, svg, caption, controls, listing, panel };
})();

// Lesson · Jumps & Loops
(() => {
  const T = window.Tiny8;
  const css = document.createElement('style');
  css.textContent = `svg .br-arc{fill:none;stroke:var(--on);stroke-width:4.5;stroke-linecap:round;stroke-dasharray:9 7;animation:flow .5s linear infinite}
    svg .br-arc.off{stroke:var(--ink3);stroke-width:2.5;stroke-dasharray:3 6;animation:none;opacity:.7}
    svg .br-arc.back{stroke:var(--accent)}
    #stage svg.scene.br-still{animation:none}
    svg .br-e{fill:none;stroke:var(--ink3);stroke-width:3} svg .br-e.live{stroke:var(--on);stroke-width:4;stroke-dasharray:9 7;animation:flow .5s linear infinite}
    svg .br-ahp{fill:var(--ink3)} svg .br-ahp.on{fill:var(--on)}
    svg .br-el{fill:var(--ink2);font:700 13px var(--mono)} svg .br-el.on{fill:#c47a00}
    svg .br-b rect{fill:var(--panel);stroke:var(--line);stroke-width:2} svg .br-b.on rect{fill:var(--on-soft);stroke:var(--on);stroke-width:3}
    svg .br-bt{fill:var(--accent);font:800 11px var(--sans);letter-spacing:.14em} svg .br-bc{fill:var(--ink);font:700 14.5px var(--mono)}
    svg .br-tok{fill:var(--on);stroke:var(--stroke);stroke-width:2;animation:blink 1s infinite}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const LOOP = { mem: [0x2F, 0x30, 0xA0, 0x71, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], data: [15] };
  const countdown = n => ({ mem: [0x60 | n, 0x2F, 0xA0, 0x40, 0x86, 0x72, 0xA0, 0x00, 0, 0, 0, 0, 0, 0, 0, 1], data: [15] });
  const mult = (x, y) => ({ mem: [0x1D, 0x2E, 0x30, 0x5D, 0xA0, 0x1F, 0x2C, 0x40, 0x5F, 0x8B, 0x70, 0x00, 1, 0, x, y], data: [12, 13, 14, 15] });
  const ifelse = (a, b) => ({ mem: [0x1E, 0x2F, 0x40, 0x86, 0x60, 0x77, 0x61, 0xA0, 0x00, 0, 0, 0, 0, 0, a, b], data: [14, 15] });
  const at = p => (p.last >= 0 ? p.last : p.pc);

  // a board step with extra +/- buttons; params live in st[key + 'P']
  function boardStep(api, key, o = {}) {
    const st = api.st, p = st[key]; let toasted = false;
    const draw = still => { api.svg(T.svg(p, { still })); api.refresh(); };
    const c = T.controls(api, p, draw, { unit: 'instr', speed: o.speed || 5, base: 3000, stepLabel: 'Step', post: o.post || '', compact: !!o.post,
      onTick: () => { if (o.onTick) o.onTick(p); if (p.jump && !toasted && o.jumpToast) { toasted = true; api.toast(o.jumpToast); } if (p.halted && o.haltToast) api.toast(o.haltToast(p)); } });
    if (o.onBtn) c.ov.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) { c.stop(); o.onBtn(b.dataset.x, c.ov); draw(true); } });
    draw(false);
    return c;
  }
  // C on top, TINY-8 below; map: asm address → C line
  function twin(cLines, asmP, map, cmt) {
    const r = T.listing(asmP, { skipZero: true, lastCode: Math.max(...Object.keys(map).map(Number)), cmt }), pc = at(asmP);
    const lines = ['<span class="c">// C</span>'].concat(cLines, ['', '<span class="c">; TINY-8</span>'], r.lines);
    const hl = r.hl.map(i => i + cLines.length + 3);
    if (asmP.stage && map[pc] != null) hl.push(map[pc] + 1);
    return { lines, hl };
  }

  // a quadratic arc between two world points, raised by lift
  function arc(a, b, lift, cls) {
    const P0 = Iso.P(...a), P2 = Iso.P(...b), P1 = Iso.P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(a[2], b[2]) + lift);
    return `<path class="br-arc ${cls || ''}" d="M${P0.map(v => v.toFixed(1))} Q${P1.map(v => v.toFixed(1))} ${P2.map(v => v.toFixed(1))}"/>`;
  }

  const FORK = { 4: 'LDI 0', 5: 'JMP 7', 6: 'LDI 1', 7: 'OUT' };

  Course.register(T.fixCode({
    id: 'branches',
    state: () => ({ loop: T.make(LOOP.mem, LOOP.data), fk: { op: 'JZ', Z: 1, C: 0, pc: 3 }, cdN: 5, cd: T.make(countdown(5).mem, countdown(5).data),
      mx: 3, my: 4, mul: T.make(mult(3, 4).mem, mult(3, 4).data), ia: 4, ib: 4, ie: T.make(ifelse(4, 4).mem, ifelse(4, 4).data),
      cf: { x: 3, n: 4, at: 'start', sum: 0, left: 4, iters: 0, taken: 0 } }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'JMP: rewrite the PC', tag: 'Concept',
        body: `<p>So far the PC only ever went up by one. <b>JMP a</b> breaks that rule: it writes a new address straight into the PC, so the next fetch comes from somewhere else.</p>
               <p>This program adds 1, shows it, then jumps back to cell 1. Run it. It will never stop: an <b>infinite loop</b>.</p>`,
        note: ['Everyday loops', 'Your OS, a game, a web server: each has an infinite loop at its heart that waits for something to happen, handles it, and jumps back.'],
        scene(api) { boardStep(api, 'loop', { speed: 6, jumpToast: '↩️ JMP 1: the PC jumped backwards!' }); },
        code: st => { const r = twin(['<span class="k">while</span> (<span class="n">1</span>) {', '    a = a + <span class="n">1</span>;', '    out(a);', '}'], st.loop, { 0: 1, 1: 1, 2: 2, 3: 3 }, { 0: 'B ← 1', 1: 'A ← A + 1', 2: 'show A', 3: 'back to cell 1, forever' }); return { title: 'An infinite loop', ...r }; },
        panel: st => T.panel(st.loop),
      },
      // 2 ─────────────────────────────
      {
        title: 'Decisions: JZ and JC', tag: 'Play',
        body: `<p>A <b>conditional jump</b> only jumps if a flag is set. <b>JZ</b> jumps if the last result was zero; <b>JC</b> if it carried or borrowed. Otherwise the PC just moves on to the next cell.</p>
               <p>Click the flags to set them, pick a jump, then press <b>Go</b>. That one choice is every "if" ever written.</p>`,
        note: ['Remember the ALU', 'The flags are set by the last ADD or SUB. So "is A equal to B?" becomes: subtract them, then JZ. That is exactly what x86\'s <code>cmp</code> + <code>je</code> do.'],
        scene(api) {
          const st = api.st, f = st.fk;
          const taken = () => f.op === 'JMP' || (f.op === 'JZ' ? f.Z : f.C);
          const draw = () => {
            Iso.reset(40); const t = taken();
            let s = Iso.box(-0.8, -0.8, -0.4, 10.6, 5.6, 0.4, { cls: 'board' });
            for (let k = 3; k <= 7; k++) {
              const x = (k - 3) * 1.9, here = f.pc === k;
              s += Iso.box(x, 0, 0, 1.6, 1.1, .7, { cls: 'plain ' + (here ? 'on pop' : k === 3 ? 't8pc' : ''), extra: Iso.textL(x + .8, 1.1, .35, k === 3 ? f.op + ' 6' : FORK[k], '', 13) + Iso.textT(x + .8, .55, .7, k, 'dark', 12) });
            }
            ['Z', 'C'].forEach((n, i) => { const on = f[n]; s += Iso.box(2.6 + i * 2.4, 3, 0, 1.4, 1.4, on ? 1.1 : .5, { cls: 'click ' + (on ? 'on' : ''), id: n, extra: Iso.textL(3.3 + i * 2.4, 4.4, on ? .55 : .25, n + ' = ' + on, '', 14) }); });
            if (f.pc === 3) {
              s += arc([.8, .55, .7], [2.7, .55, .7], 1.2, t ? 'off' : '') + arc([.8, .55, .7], [6.5, .55, .7], 3, t ? '' : 'off');
              s += Iso.pill(2.7, .55, 1.6, 'not taken → 4', t ? 'soft' : 'on', 40) + Iso.pill(6.5, .55, 1.6, 'taken → 6', t ? 'on' : 'soft', 75);
            } else s += Iso.halo((f.pc - 3) * 1.9 + .8, .55, .9, 60);
            api.svg(Iso.svg(s, 30)); api.refresh();
          };
          onClick(api, id => { f[id] ^= 1; f.pc = 3; draw(); });
          const o = api.overlay(['JZ', 'JC', 'JMP'].map(n => `<button class="sbtn ${f.op === n ? 'pri' : ''}" data-op="${n}">${n} 6</button>`).join('') + '<button class="sbtn pri" id="go">▶ Go</button>', 'bottom');
          o.onclick = e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.id === 'go') { if (f.pc !== 3) f.pc = 3; else { f.pc = taken() ? 6 : 4; api.toast(f.pc === 6 ? `Jump taken: PC ← 6` : `Not taken: PC just moved to 4`); } b.textContent = f.pc === 3 ? '▶ Go' : '↺ Again'; }
            else { f.op = b.dataset.op; f.pc = 3; o.querySelectorAll('[data-op]').forEach(x => x.classList.toggle('pri', x === b)); o.querySelector('#go').textContent = '▶ Go'; }
            draw();
          };
          draw();
        },
        code: st => { const f = st.fk, cond = f.op === 'JMP' ? 'always' : f.op === 'JZ' ? 'Z == 1' : 'C == 1';
          return { title: 'What the control unit does', lines: [`<span class="c">// executing ${f.op} 6</span>`, `<span class="k">if</span> (${cond})`, '    PC = <span class="n">6</span>;      <span class="c">// jump: overwrite the PC</span>', '<span class="k">else</span>', '    <span class="c">// do nothing: PC is already 4</span>'], hl: f.pc === 6 ? [1, 2] : f.pc === 4 ? [3, 4] : [] }; },
        panel: st => ({ title: 'Jump rules', rows: [{ k: '<code>JMP a</code>', sub: 'always', v: 'PC ← a', hl: st.fk.op === 'JMP' }, { k: '<code>JZ a</code>', sub: 'if Z = 1', v: 'PC ← a', hl: st.fk.op === 'JZ' }, { k: '<code>JC a</code>', sub: 'if C = 1', v: 'PC ← a', hl: st.fk.op === 'JC' }, { k: 'Z flag', v: st.fk.Z }, { k: 'C flag', v: st.fk.C }] }),
      },
      // 3 ─────────────────────────────
      {
        title: 'A countdown loop', tag: 'Play',
        body: `<p>Mix the two and you get a loop that <b>knows when to stop</b>. Each lap shows A, subtracts 1, and checks the zero flag: if zero, <b>JZ</b> jumps out; if not, <b>JMP</b> goes round again.</p>
               <p>Pick a starting number and run it. Count the laps.</p>`,
        note: ['Off by one', 'Should a countdown from 5 print 0 at the end? Loops are where most "off by one" bugs live. This one does print 0, on purpose, in cell 6.'],
        scene(api) {
          const st = api.st;
          boardStep(api, 'cd', { speed: 6, post: '<span class="slider">start <button class="t8mini" data-x="-">−</button><b class="br-n">' + st.cdN + '</b><button class="t8mini" data-x="+">+</button></span>',
            onBtn: (x, ov) => { st.cdN = clamp(st.cdN + (x === '+' ? 1 : -1), 1, 15); const c = countdown(st.cdN); T.load(st.cd, c.mem, c.data); ov.querySelector('.br-n').textContent = st.cdN; },
            haltToast: p => `🚀 Liftoff! Printed ${p.outs.join(', ')}` });
        },
        code: st => { const r = twin([`<span class="k">int</span> a = <span class="n">${st.cdN}</span>;`, '<span class="k">do</span> {', '    out(a);', '    a = a - <span class="n">1</span>;', '} <span class="k">while</span> (a != <span class="n">0</span>);', 'out(a);'], st.cd, { 0: 0, 1: 0, 2: 2, 3: 3, 4: 4, 5: 4, 6: 5, 7: 5 }, { 3: 'sets Z when A hits 0', 4: 'done? leave', 5: 'go round again' }); return { title: 'A loop with an exit', ...r }; },
        panel: st => T.panel(st.cd),
      },
      // 4 ─────────────────────────────
      {
        title: 'Multiply by adding', tag: 'Play',
        body: `<p>TINY-8 has no multiply instruction. No problem: <b>3 × 4</b> is just 3 + 3 + 3 + 3. Keep a running total, a counter, and loop until the counter hits zero.</p>
               <p>Set X and Y and run it. Watch the total grow on the display with each lap.</p>`,
        note: ['History', 'Early microprocessors like the Intel 8080 (1974) and the 6502 (1975) also had no multiply instruction. Programmers wrote loops like this one.'],
        scene(api) {
          const st = api.st;
          const reload = ov => { const m = mult(st.mx, st.my); T.load(st.mul, m.mem, m.data); ov.querySelector('.br-x').textContent = st.mx; ov.querySelector('.br-y').textContent = st.my; };
          boardStep(api, 'mul', { speed: 7, post: '<span class="slider">X <button class="t8mini" data-x="x-">−</button><b class="br-x">' + st.mx + '</b><button class="t8mini" data-x="x+">+</button></span><span class="slider">Y <button class="t8mini" data-x="y-">−</button><b class="br-y">' + st.my + '</b><button class="t8mini" data-x="y+">+</button></span>',
            onBtn: (x, ov) => { if (x[0] === 'x') st.mx = clamp(st.mx + (x[1] === '+' ? 1 : -1), 0, 15); else st.my = clamp(st.my + (x[1] === '+' ? 1 : -1), 1, 9); reload(ov); },
            haltToast: p => `✖️ ${st.mx} × ${st.my} = <b>${p.mem[13]}</b>, using only addition` });
        },
        code: st => { const r = twin(['<span class="k">int</span> sum = <span class="n">0</span>, n = Y;', '<span class="k">do</span> {', '    sum = sum + X;  out(sum);', '    n = n - <span class="n">1</span>;', '} <span class="k">while</span> (n != <span class="n">0</span>);'], st.mul, { 0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 3, 6: 3, 7: 3, 8: 3, 9: 4, 10: 4, 11: 4 }, { 0: 'A ← sum', 1: 'B ← X', 3: 'sum ← A', 5: 'A ← n', 6: 'B ← 1', 8: 'n ← A', 9: 'n = 0? done', 10: 'next lap' }); return { title: 'Multiplication loop', ...r }; },
        panel: st => { const p = st.mul; return { title: 'Loop progress', rows: [{ k: 'sum', sub: 'cell 13', v: p.mem[13], hl: true }, { k: 'X', sub: 'cell 14', v: p.mem[14] }, { k: 'n left', sub: 'cell 15', v: p.mem[15] }, { k: 'Laps done', v: p.outs.length }, { k: 'Instructions run', v: p.cyc }],
          foot: `11 instructions per lap. Real CPUs have a <code>MUL</code> circuit that does it in about 3 ticks.` }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'if / else becomes jumps', tag: 'Big idea',
        body: `<p>CPUs don't understand <code>if</code>. A compiler turns it into a <b>test and a jump</b>: subtract to compare, JZ to the "then" part, and a JMP to skip over the part that shouldn't run.</p>
               <p>Change a and b, run it, and follow both highlighted lines: the C on top, the TINY-8 below.</p>`,
        note: ['Every language', 'Python, Java, JavaScript: every <code>if</code>, <code>while</code>, <code>for</code> and function call ends up as exactly these jumps once it reaches the CPU.'],
        scene(api) {
          const st = api.st;
          const reload = ov => { const m = ifelse(st.ia, st.ib); T.load(st.ie, m.mem, m.data); ov.querySelector('.br-a').textContent = st.ia; ov.querySelector('.br-b').textContent = st.ib; };
          boardStep(api, 'ie', { speed: 4, post: '<span class="slider">a <button class="t8mini" data-x="a-">−</button><b class="br-a">' + st.ia + '</b><button class="t8mini" data-x="a+">+</button></span><span class="slider">b <button class="t8mini" data-x="b-">−</button><b class="br-b">' + st.ib + '</b><button class="t8mini" data-x="b+">+</button></span>',
            onBtn: (x, ov) => { const k = x[0] === 'a' ? 'ia' : 'ib'; st[k] = clamp(st[k] + (x[1] === '+' ? 1 : -1), 0, 15); reload(ov); },
            haltToast: p => p.outs[0] ? '✅ a == b, so the "then" part ran: printed 1' : '❌ a ≠ b, so the "else" part ran: printed 0' });
        },
        code: st => { const r = twin(['<span class="k">if</span> (a == b)', '    out(<span class="n">1</span>);', '<span class="k">else</span>', '    out(<span class="n">0</span>);'], st.ie, { 0: 0, 1: 0, 2: 0, 3: 0, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1 }, { 2: 'A − B: zero if equal', 3: 'equal? go to "then"', 4: 'else: A ← 0', 5: 'skip the "then" part', 6: 'then: A ← 1' }); return { title: 'if / else, compiled', ...r }; },
        panel: st => T.panel(st.ie),
      },
      // 6 ─────────────────────────────
      {
        title: 'Loops as a graph', tag: 'Deep dive',
        body: `<p>Compilers see code as a <b>control-flow graph</b>: straight runs of instructions called <b>basic blocks</b>, joined by jumps. A loop is simply an arrow pointing <b>backwards</b>.</p>
               <p>Step through <code>while (n != 0)</code> and watch the token travel the graph. The code panel shows the same loop in real x86-64.</p>`,
        note: ['Modern CPUs guess', 'A jump is a fork the CPU hits before it knows the flags. Modern chips <b>predict</b> which way it will go, and for loops like this one they are almost always right. More in Modern CPU Tricks.'],
        scene(api) {
          const st = api.st, c = st.cf; let t = null; c.drawn = false;
          const step = () => {
            if (c.at === 'start') { c.sum = 0; c.left = c.n; c.iters = 0; c.taken = 0; c.at = 'entry'; c.edge = ''; }
            else if (c.at === 'entry') { if (c.left === 0) { c.at = 'done'; c.edge = 'skip'; } else { c.at = 'loop'; c.edge = 'in'; } }
            else if (c.at === 'loop') { c.sum += c.x; c.left--; c.iters++; if (c.left !== 0) { c.taken++; c.edge = 'back'; } else { c.at = 'done'; c.edge = 'out'; } }
            else if (c.at === 'done') { c.at = 'start'; c.edge = ''; }
            draw(); api.refresh();
          };
          // flat graph: three basic blocks and four edges
          const draw = () => {
            const B = { entry: [70, 'ENTRY', 'sum = 0;  if (n == 0) goto exit;'], loop: [200, 'LOOP BODY', 'sum += x;  n--;  if (n != 0) goto loop;'], done: [330, 'EXIT', 'return sum;'] };
            const E = (id, d, lab, lx, ly) => `<path class="br-e ${c.edge === id ? 'live' : ''}" d="${d}" marker-end="url(#br-ah${c.edge === id ? 'on' : ''})"/>` + (lab ? `<text class="br-el ${c.edge === id ? 'on' : ''}" x="${lx}" y="${ly}">${lab}</text>` : '');
            let s = `<svg class="scene ${c.drawn ? 'br-still' : ''}" viewBox="0 0 640 420"><defs><marker id="br-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" class="br-ahp"/></marker><marker id="br-ahon" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" class="br-ahp on"/></marker></defs>`;
            s += E('in', 'M320,110 L320,192', 'n ≠ 0', 332, 156) + E('out', 'M320,240 L320,322', 'n = 0', 332, 286);
            s += E('back', 'M500,232 C590,250 590,180 500,206', 'jump back', 512, 172) + E('skip', 'M140,90 C40,130 40,330 140,350', 'n = 0', 30, 222);
            Object.entries(B).forEach(([k, [y, t, code]]) => {
              const on = c.at === k;
              s += `<g class="br-b ${on ? 'on' : ''}"><rect x="140" y="${y - 30}" width="360" height="70" rx="12"/><text class="br-bt" x="158" y="${y - 8}">${t}</text><text class="br-bc" x="158" y="${y + 20}">${code}</text></g>`;
              if (on) s += `<circle class="br-tok" cx="486" cy="${y - 16}" r="7"/>`;
            });
            api.svg(s + '</svg>'); c.drawn = true;
          };
          const o = api.overlay(`<button class="sbtn" data-a="step">Step</button><button class="sbtn pri" data-a="run">▶ Run</button><span class="slider">n <button class="t8mini" data-a="n-">−</button><b class="br-cn">${c.n}</b><button class="t8mini" data-a="n+">+</button></span><span class="slider">x <button class="t8mini" data-a="x-">−</button><b class="br-cx">${c.x}</b><button class="t8mini" data-a="x+">+</button></span>`, 'bottom');
          const stop = () => { clearInterval(t); t = null; o.querySelector('[data-a=run]').textContent = '▶ Run'; };
          o.onclick = e => {
            const a = (e.target.closest('[data-a]') || {}).dataset?.a; if (!a) return;
            if (a === 'step') { stop(); step(); }
            else if (a === 'run') { if (t) stop(); else { t = setInterval(() => { step(); if (c.at === 'start') stop(); }, 650); o.querySelector('[data-a=run]').textContent = '⏸ Pause'; } }
            else { stop(); const k = a[0]; c[k] = clamp(c[k] + (a[1] === '+' ? 1 : -1), 0, 9); c.at = 'start'; c.edge = ''; o.querySelector('.br-c' + k).textContent = c[k]; draw(); api.refresh(); }
          };
          api.onLeave(stop);
          draw();
        },
        code: st => { const at = st.cf.at;
          return { title: 'x86-64, laid out like a compiler', lines: ['<span class="c">; int mul(int x, int n)   x in edi, n in esi</span>', '<span class="n">mul:</span>', '    <span class="k">mov</span>  eax, <span class="n">0</span>        <span class="c">; sum = 0</span>', '    <span class="k">test</span> esi, esi     <span class="c">; n == 0 ?</span>', '    <span class="k">je</span>   .done', '<span class="n">.loop:</span>', '    <span class="k">add</span>  eax, edi     <span class="c">; sum += x</span>', '    <span class="k">sub</span>  esi, <span class="n">1</span>       <span class="c">; n--, sets Z</span>', '    <span class="k">jne</span>  .loop        <span class="c">; Z == 0: go back</span>', '<span class="n">.done:</span>', '    <span class="k">ret</span>              <span class="c">; result in eax</span>'],
            hl: at === 'entry' ? [2, 3, 4] : at === 'loop' ? [6, 7, 8] : at === 'done' ? [10] : [] }; },
        panel: st => { const c = st.cf; return { title: 'Running the graph', rows: [{ k: 'Block', v: c.at === 'start' ? '–' : c.at, hl: true }, { k: 'sum', v: c.sum }, { k: 'n left', v: c.at === 'start' ? c.n : c.left }, { k: 'Laps', v: c.iters }, { k: 'Backward jumps', v: c.taken }],
          foot: 'An optimising compiler may spot this pattern and replace the whole loop with one <code>imul</code> instruction.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>With one jump instruction and a flag, a CPU can decide and repeat: that's enough to compute anything. Next: how jumps that <b>come back</b> give us functions. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What does <code>JMP 3</code> actually change?', o: ['Register A', 'The program counter', 'Memory cell 3', 'The flags'], a: 1, why: 'It overwrites the PC, so the next fetch comes from cell 3.' },
          { q: 'The Z flag is 0. What does <code>JZ 9</code> do?', o: ['Jumps to 9', 'Halts', 'Nothing: the PC moves on to the next cell', 'Sets Z to 1'], a: 2, why: 'A conditional jump only jumps when its flag is set.' },
          { q: 'How does a compiler usually turn <code>if (a == b)</code> into machine code?', o: ['A special IF instruction', 'Subtract (compare), then a conditional jump', 'It copies the code twice', 'It asks the OS'], a: 1, why: 'Compare sets the flags, a conditional jump picks the path.' },
        ],
        scene(api) { const m = mult(3, 4), p = T.make(m.mem, m.data); for (let i = 0; i < 20; i++) T.instr(p); while (!p.jump && !p.halted) T.instr(p); api.svg(T.svg(p, { cap: false })); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'JMP', sub: 'always overwrite the PC', v: 'goto' }, { k: 'JZ / JC', sub: 'jump only if a flag is set', v: 'if' }, { k: 'Loop', sub: 'a jump backwards', v: 'while' }, { k: 'CFG', sub: 'blocks joined by jumps', v: 'compiler view' }],
          foot: 'Next up: <b>the stack and function calls</b>.' }),
      },
    ],
  }));
})();
