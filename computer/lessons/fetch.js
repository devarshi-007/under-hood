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

// Lesson · Fetch, Decode, Execute
(() => {
  const T = window.Tiny8;
  const css = document.createElement('style');
  css.textContent = `svg .box.fe-op.on .ft{fill:var(--accent)} svg .box.fe-op.on .fr{fill:var(--face-l)} svg .box.fe-arg.on .fr{fill:var(--face-l)}
    svg .ftxt.fe-lbl{fill:var(--ink2);font-family:var(--sans)}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });
  // 5 + 7: load, load, add, store, show, stop. Cells 13-15 are data.
  const ADD_PROG = [0x1E, 0x2F, 0x30, 0x5D, 0xA0, 0x00, 0, 0, 0, 0, 0, 0, 0, 0, 5, 7];
  const ADD_DATA = [13, 14, 15];
  const CMT = { 0: 'A ← mem[14]', 1: 'B ← mem[15]', 2: 'A ← A + B', 3: 'mem[13] ← A', 4: 'show A', 5: 'stop' };
  // self-modifying: cell 15 holds 160 = A0 = the OUT instruction
  const SELF = [0x1F, 0x53, 0x67, 0x00, 0x00, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0xA0];
  const DESC = {
    pc: '<b>Program Counter</b>: the address of the <i>next</i> instruction. A finger on the recipe line.',
    ir: '<b>Instruction Register</b>: holds the instruction being worked on right now.',
    cu: '<b>Control Unit</b>: reads the IR and switches every other part on and off at the right moment.',
    out: '<b>Output</b>: a display. <code>OUT</code> copies A here so we can see it.',
    a: '<b>Register A</b>, the accumulator: 8 flip-flops where results land.',
    b: '<b>Register B</b>: the second number for the ALU.',
    alu: '<b>ALU</b>: the adder you built, plus subtraction. Does the arithmetic.',
    z: '<b>Z flag</b>: set to 1 when the last ALU result was zero.',
    c: '<b>C flag</b>: set to 1 when the last ALU result overflowed (carry) or borrowed.',
  };
  const SIGS = ['PC_OUT', 'MEM_READ', 'IR_LOAD', 'PC_INC', 'DECODE', 'A_LOAD', 'B_LOAD', 'ALU_ADD', 'ALU_SUB', 'FLAGS', 'A_OUT', 'MEM_WRITE', 'IR_OUT', 'PC_LOAD', 'OUT_LOAD', 'HALT'];

  const boardStep = (api, key, o = {}) => {
    const p = api.st[key];
    const draw = still => { api.svg(T.svg(p, { still, ...(o.view || {}) })); api.refresh(); };
    T.controls(api, p, draw, o.ctl || {});
    draw(false);
    return { p, draw };
  };

  Course.register(T.fixCode({
    id: 'fetch',
    state: () => ({ part: 'cu', tour: T.make(ADD_PROG, ADD_DATA), f: T.make(ADD_PROG, ADD_DATA), ir: 0x1E,
      run: T.make(ADD_PROG, ADD_DATA), cu: T.make(ADD_PROG, ADD_DATA), self: T.make(SELF, [15]), asCode: false }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Meet TINY-8', tag: 'Concept',
        body: `<p>Time to put everything together into a whole computer. This is <b>TINY-8</b>, a toy CPU we'll use for the rest of the unit.</p>
               <p>At the back: <b>memory</b>, 16 numbered cells of one byte each. In front: the <b>CPU</b>, made of registers, an ALU and a control unit. Click any part.</p>`,
        note: ['Real chips', 'The Intel 4004 (1971), the first microprocessor, was not much bigger than this: 4-bit registers and about 2,300 transistors.'],
        scene(api) {
          const st = api.st, p = st.tour;
          const draw = still => {
            const cell = st.part[0] === 'm' ? +st.part.slice(1) : -1;
            const msg = cell >= 0 ? `<b>Memory cell ${cell}</b>: one byte, value ${p.mem[cell]} (${T.hex(p.mem[cell])} hex). ${p.data.has(cell) ? 'Here it is used as <b>data</b>.' : `Here it is the instruction <b>${T.dis(p.mem[cell])}</b>.`}` : DESC[st.part];
            api.svg(T.svg(p, { click: true, hi: st.part, still, cap: false }).replace(/$/, `<div class="t8cap">${msg}</div>`));
            api.refresh();
          };
          onClick(api, id => { st.part = id; draw(true); });
          draw(false);
        },
        code: () => ({ title: 'TINY-8 instruction set', lines: T.OPS.map((m, i) => `<span class="n">${T.hex(i, 1)}</span>  <span class="k">${(m + (T.ARG[i] ? (i === 6 ? ' n' : ' a') : '')).padEnd(5, ' ')}</span> <span class="c">${T.MEAN[i]}</span>`), hl: [] }),
        panel: st => ({ title: 'The parts', rows: ['pc', 'ir', 'cu', 'a', 'b', 'alu', 'out'].map(k => ({ k: T.NAMES[k], v: k.toUpperCase(), hl: st.part === k }))
          .concat([{ k: 'Memory', sub: '16 cells × 8 bits', v: 'm0–m15', hl: st.part[0] === 'm' }]), foot: 'Each instruction is <b>one byte</b>: 4 bits say <i>what</i> to do, 4 bits say <i>where</i> or <i>how much</i>.' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Fetch', tag: 'Concept',
        body: `<p>A CPU only ever does one thing, forever: <b>fetch</b> an instruction, figure it out, do it. Repeat.</p>
               <p>Fetching takes three moves. The <b>PC</b> picks a memory cell, that cell's byte is copied into the <b>IR</b>, then the PC adds 1. Press <b>Step</b> and follow the PC as it walks through memory.</p>`,
        note: ['Notice', 'The PC happily walks into cells 13–15 too. The CPU has no idea which bytes are "code" and which are "data". It just fetches whatever is next.'],
        scene(api) {
          boardStep(api, 'f', { ctl: { tick: p => { T.micro(p); if (p.ph === 3) { p.ph = 0; p.cyc++; } }, stepLabel: 'Step' } });
        },
        code: st => ({ title: 'The fetch, in pseudocode', lines: ['<span class="k">loop</span>:', '  address_bus = PC              <span class="c">// 1. which cell?</span>', '  IR = memory[address_bus]      <span class="c">// 2. copy it in</span>', '  PC = PC + <span class="n">1</span>                  <span class="c">// 3. point at the next</span>', '  <span class="c">// (decode and execute come next)</span>'],
          hl: st.f.stage ? [[3, 1, 2][st.f.ph]] : [] }),
        panel: st => T.panel(st.f, 'Fetch state'),
      },
      // 3 ─────────────────────────────
      {
        title: 'Decode', tag: 'Play',
        body: `<p>The byte in the IR is split in two. The top 4 bits are the <b>opcode</b>: <i>what</i> to do. The bottom 4 are the <b>operand</b>: a memory address or a small number.</p>
               <p>The <b>decoder</b>, a little circuit of AND gates, lights exactly one wire for each opcode. Click the IR's bits.</p>`,
        note: ['Gates again', 'A 4-to-16 decoder is 16 AND gates, each wired to spot one pattern. The LDA wire is <code>NOT b7 AND NOT b6 AND NOT b5 AND b4</code>.'],
        scene(api) {
          const st = api.st;
          const draw = pop => {
            Iso.reset(34);
            const op = st.ir >> 4, n = st.ir & 15;
            let s = Iso.box(-0.8, -0.8, -0.4, 13.2, 8.6, 0.4, { cls: 'board' });
            // wires: opcode bits → decoder → lamp
            if (op <= 10) s += Iso.line([[2.6, 4, 0], [op * 1.1 + .45, 5.4, 0]], 'wire live');
            for (let k = 0; k < 8; k++) {
              const bit = (st.ir >> (7 - k)) & 1, x = k * 1.3 + (k > 3 ? .5 : 0);
              s += Iso.box(x, 0, 0, 1, 1, bit ? 1.1 : .55, { cls: 'click ' + (k < 4 ? 'fe-op ' : 'fe-arg ') + (bit ? 'on ' : '') + (pop === k ? 'pop' : ''), id: k, extra: Iso.textL(x + .5, 1, bit ? .55 : .27, bit, '', 14) });
            }
            s += Iso.box(0, 2.6, 0, 5.2, 1.4, .8, { cls: 'plain', extra: Iso.textL(2.6, 4, .4, 'DECODER → ' + (T.OPS[op] || '???'), 'big', 14) });
            s += Iso.box(6.6, 2.6, 0, 4.4, 1.4, .8, { cls: 'plain', extra: Iso.textL(8.8, 4, .4, 'operand = ' + n, '', 12) });
            for (let k = 0; k <= 10; k++) s += Iso.box(k * 1.1, 5.4, 0, .95, .9, k === op ? .9 : .45, { cls: k === op ? 'on pop' : 'plain', extra: Iso.textL(k * 1.1 + .475, 6.3, k === op ? .45 : .225, T.OPS[k], '', 10) });
            if (op <= 10) s += Iso.halo(op * 1.1 + .45, 5.85, 1, 50);
            s += Iso.pill(2.45, 0.5, 1.1, 'opcode ' + T.bin(op, 4), 'acc', 70) + Iso.pill(7.7, 0.5, 1.1, 'operand ' + T.bin(n, 4), 'on', 70);
            api.svg(Iso.svg(s, 30));
          };
          onClick(api, id => { st.ir ^= 1 << (7 - +id); draw(+id); api.refresh(); if (st.ir >> 4 > 10) api.toast('No wire lights up: TINY-8 has no opcode ' + (st.ir >> 4)); });
          const o = api.overlay(`<button class="sbtn" data-r="1">🎲 Random instruction</button><button class="sbtn" data-n="0x1E">LDA 14</button><button class="sbtn" data-n="0x30">ADD</button><button class="sbtn" data-n="0x75">JMP 5</button>`, 'bottom');
          o.onclick = e => { const b = e.target.closest('button'); if (!b) return; st.ir = b.dataset.r ? ((Math.random() * 11 | 0) << 4) | (Math.random() * 16 | 0) : +b.dataset.n; draw(); api.refresh(); };
          draw();
        },
        code: st => {
          const op = st.ir >> 4, L = ['op      = IR >> <span class="n">4</span>;     <span class="c">// top 4 bits</span>', 'operand = IR & <span class="n">0x0F</span>;  <span class="c">// bottom 4 bits</span>', '<span class="k">switch</span> (op) {'];
          T.OPS.forEach((m, i) => L.push(`  <span class="k">case</span> <span class="n">${i}</span>: ${m.padEnd(3, ' ')} <span class="c">// ${T.MEAN[i]}</span>`));
          L.push('  <span class="k">default</span>: halt();  <span class="c">// unknown</span>', '}');
          return { title: 'A decoder, written in C', lines: L, hl: [op <= 10 ? op + 3 : 14] };
        },
        panel: st => ({ title: 'The IR, split', rows: [{ k: 'IR', v: T.bin(st.ir).replace(/(.{4})/, '$1 ') }, { k: 'Opcode', sub: 'top 4 bits', v: T.bin(st.ir >> 4, 4) + ' = ' + (st.ir >> 4), hl: true }, { k: 'Operand', sub: 'bottom 4 bits', v: T.bin(st.ir & 15, 4) + ' = ' + (st.ir & 15) }, { k: 'Means', v: T.dis(st.ir), hl: true }] }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Execute', tag: 'Play',
        body: `<p>Now the full cycle: <b>fetch → decode → execute</b>, over and over. This program adds the 5 and 7 stored in cells 14 and 15.</p>
               <p>Press <b>Run</b> and watch the bytes jump between parts. Lit parts are the ones the control unit has switched on for this moment.</p>`,
        note: ['Speed', 'TINY-8 needs 5 small steps per instruction. A modern core finishes several instructions <b>per tick</b>: billions every second. You\'ll see how in Pipelining.'],
        scene(api) { boardStep(api, 'run', { ctl: { speed: 4 } }); },
        code: st => { const r = T.listing(st.run, { cmt: CMT, n: 16, skipZero: true, lastCode: 5 }); return { title: 'The program in memory', ...r }; },
        panel: st => T.panel(st.run),
      },
      // 5 ─────────────────────────────
      {
        title: 'The control unit, the conductor', tag: 'Deep dive',
        body: `<p>Nothing moves on its own. Each tick, the <b>control unit</b> turns on a handful of <b>control signals</b>: "PC, talk to the bus", "IR, listen", "ALU, add".</p>
               <p>Which signals fire depends on the opcode and the step number. Step slowly and watch the signal list on the right.</p>`,
        note: ['Microcode', 'In many CPUs this table is stored in a small ROM called <b>microcode</b>. Intel and AMD still ship microcode updates to patch bugs, for example after the Spectre flaw in 2018.'],
        scene(api) { boardStep(api, 'cu', { ctl: { speed: 2 } }); },
        code: st => {
          const p = st.cu, op = p.ir >> 4, ex = { 0: 'HALT', 1: 'MEM_READ A_LOAD', 2: 'MEM_READ B_LOAD', 3: 'ALU_ADD A_LOAD FLAGS', 4: 'ALU_SUB A_LOAD FLAGS', 5: 'A_OUT MEM_WRITE', 6: 'IR_OUT A_LOAD', 7: 'IR_OUT PC_LOAD', 8: 'if Z: IR_OUT PC_LOAD', 9: 'if C: IR_OUT PC_LOAD', 10: 'A_OUT OUT_LOAD' }[op] || 'HALT';
          const done = (p.ph + 4) % 5;
          return { title: `Microcode for ${T.dis(p.ir)}`, lines: ['<span class="c">// step : control signals turned on</span>', `<span class="n">T0</span> : PC_OUT`, `<span class="n">T1</span> : MEM_READ IR_LOAD`, `<span class="n">T2</span> : PC_INC`, `<span class="n">T3</span> : DECODE`, `<span class="n">T4</span> : ${ex}`], hl: p.stage ? [done + 1] : [] };
        },
        panel: st => ({ title: 'Control signals', rows: SIGS.filter(s => st.cu.sig.includes(s) || ['PC_OUT', 'MEM_READ', 'IR_LOAD', 'PC_INC', 'A_LOAD', 'ALU_ADD', 'MEM_WRITE', 'PC_LOAD'].includes(s)).map(s => ({ k: `<code>${s}</code>`, v: st.cu.sig.includes(s) ? 'ON' : '·', hl: st.cu.sig.includes(s) })),
          foot: 'Each signal is one wire from the control unit to a part: a register\'s <i>load</i> input, the ALU\'s operation bits, memory\'s read/write pin.' }),
      },
      // 6 ─────────────────────────────
      {
        title: 'Program and data share memory', tag: 'Big idea',
        body: `<p>Cell 15 holds the number <b>160</b>. In binary that's <code>1010 0000</code>, which is also the instruction <b>OUT</b>. Same bits, two meanings.</p>
               <p>Because instructions are just bytes in memory, a program can <b>write new instructions</b>. Run this one and watch cell 3.</p>`,
        note: ['The von Neumann idea', 'Keeping code and data in one memory was described by John von Neumann in 1945. It\'s why you can download a program and run it. It\'s also why some attacks work: sneak in data, then trick the CPU into running it.'],
        scene(api) {
          const st = api.st, p = st.self;
          const sync = () => { p.data = new Set(st.asCode ? [] : [15]); };
          sync();
          const draw = still => { api.svg(T.svg(p, { still })); api.refresh(); if (p.changed === 3) api.toast('🤯 The program rewrote its own instruction!'); };
          const c = T.controls(api, p, draw, { unit: 'instr', speed: 2, base: 2600, stepLabel: 'Step', post: `<button class="sbtn" data-a="view">${st.asCode ? 'Show cell 15 as a number' : 'Show cell 15 as code'}</button>` });
          c.ov.addEventListener('click', e => { const b = e.target.closest('[data-a=view]'); if (!b) return; st.asCode = !st.asCode; sync(); b.textContent = st.asCode ? 'Show cell 15 as a number' : 'Show cell 15 as code'; draw(true); });
          draw(false);
        },
        code: st => { const r = T.listing(st.self, { cmt: { 0: 'A ← 160 (the OUT byte)', 1: 'write it over cell 3!', 2: 'A ← 7', 3: st.self.mem[3] === 0xA0 ? 'was HLT, now OUT' : 'just HLT… for now', 4: 'stop' }, n: 16, skipZero: true, lastCode: 4 }); return { title: 'Self-modifying code', ...r }; },
        panel: st => T.panel(st.self),
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>You just watched a whole computer think, one tick at a time. Next: writing your own programs for it. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What does the program counter hold?', o: ['The result of the last addition', 'The address of the next instruction', 'How many instructions have run', 'The current instruction'], a: 1, why: 'The PC points at the next cell to fetch. The IR holds the current instruction.' },
          { q: 'In TINY-8, the byte <code>0010 1111</code> means…', o: ['ADD', 'LDA 15', 'LDB 15', 'JMP 2'], a: 2, why: 'Opcode 0010 = 2 = LDB, operand 1111 = 15.' },
          { q: 'Why can a program change its own instructions?', o: ['A special CPU mode', 'Instructions and data are both bytes in the same memory', 'The ALU can edit code', 'It cannot'], a: 1, why: 'That\'s the von Neumann architecture: one memory for both.' },
        ],
        scene(api) { const p = T.make(ADD_PROG, ADD_DATA); T.instr(p); T.instr(p); T.micro(p); T.micro(p); T.micro(p); T.micro(p); T.micro(p); api.svg(T.svg(p, { cap: false })); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Fetch', sub: 'PC → memory → IR, PC + 1', v: '1' }, { k: 'Decode', sub: 'opcode lights one wire', v: '2' }, { k: 'Execute', sub: 'control signals move data', v: '3' }, { k: 'von Neumann', sub: 'code and data share memory', v: '1945' }],
          foot: 'Next up: <b>machine code and assembly</b>, where you write programs for TINY-8 yourself.' }),
      },
    ],
  }));
})();
