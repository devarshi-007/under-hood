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

// Lesson · Machine Code & Assembly
(() => {
  const T = window.Tiny8;
  const css = document.createElement('style');
  css.textContent = `svg .box.as-op.on .ft{fill:var(--accent)} svg .box.as-op.on .fr{fill:var(--face-l)} svg .box.as-arg.on .fr{fill:var(--face-l)}
    svg .box.as-led.on .fr{fill:#e08a00}
    .as-sel{font:700 15px var(--mono);background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:7px 10px;cursor:pointer}
    .as-ed{display:grid;grid-template-columns:1fr 1fr;gap:6px 16px;padding:0 18px;margin-top:-40px;width:100%;max-width:640px}
    .as-ed .as-res{grid-column:1/3;text-align:center;font-size:13.5px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:7px 12px;margin-bottom:6px}
    .as-row{display:flex;align-items:center;gap:6px;background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:4px 8px;font:13px var(--mono)}
    .as-row b{width:20px;color:var(--ink3);text-align:right;margin-right:2px}
    .as-row select,.as-row input{font:700 13px var(--mono);background:var(--panel2);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:2px 3px}
    .as-row input{width:58px}
    .as-row code{margin-left:auto;color:var(--ink2)}
    .as-row.data{background:color-mix(in srgb,#5b6fa8 14%,var(--panel))}
    .as-row.as-pc{border-color:var(--accent);box-shadow:inset 3px 0 var(--accent)}`;
  document.head.appendChild(css);
  const onClick = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id); });

  const PRESETS = {
    add: { name: 'Add 5 + 7', mem: [0x1E, 0x2F, 0x30, 0x5D, 0xA0, 0x00, 0, 0, 0, 0, 0, 0, 0, 0, 5, 7], data: [13, 14, 15] },
    double: { name: 'Double 21', mem: [0x1F, 0x2F, 0x30, 0xA0, 0x00, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 21], data: [15] },
    count: { name: 'Count forever', mem: [0x2F, 0x30, 0xA0, 0x71, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], data: [15] },
    blank: { name: 'Blank', mem: [], data: [] },
  };
  const ISA = {
    tiny: { name: 'TINY-8', rows: [['LDA 14', ['1E']], ['LDB 15', ['2F']], ['ADD', ['30']], ['OUT', ['A0']], ['HLT', ['00']]],
      note: 'Every instruction is exactly 1 byte. Simple, but only 16 addresses and 11 instructions.' },
    x86: { name: 'x86-64', rows: [['mov eax, 5', ['B8', '05', '00', '00', '00']], ['mov ebx, 7', ['BB', '07', '00', '00', '00']], ['add eax, ebx', ['01', 'D8']], ['ret', ['C3']]],
      note: 'Intel/AMD: instructions are 1 to 15 bytes long. Dense, but hard to decode fast. (<b>CISC</b>)' },
    arm: { name: 'ARM64', rows: [['mov w0, #5', ['A0', '00', '80', '52']], ['mov w1, #7', ['E1', '00', '80', '52']], ['add w0, w0, w1', ['00', '00', '01', '0B']], ['ret', ['C0', '03', '5F', 'D6']]],
      note: 'Phones, Apple M-series: every instruction is exactly 4 bytes. Easy to decode many at once. (<b>RISC</b>)' },
  };
  // why a line fails to assemble
  function why(line) {
    const m = line.trim().toUpperCase().match(/^([A-Z]+)(?:\s+(\S+))?$/);
    if (!line.trim()) return '';
    if (!m) return 'expected: NAME number';
    const op = T.OPS.indexOf(m[1]); if (op < 0) return `"${m[1]}" is not a TINY-8 instruction`;
    if (T.ARG[op] && m[2] == null) return `${m[1]} needs a number`;
    if (!T.ARG[op] && m[2] != null) return `${m[1]} takes no number`;
    if (!/^\d+$/.test(m[2]) || +m[2] > 15) return 'the number must be 0–15 (4 bits)';
    return '';
  }
  const quickRun = (mem, data) => { const p = T.make(mem, data); let n = 0; while (!p.halted && n < 200) { T.instr(p); n++; } return { outs: p.outs, halted: p.halted, n }; };

  // two-tone byte: opcode nibble (teal) and operand nibble (amber)
  function drawEnc(api, v, pop) {
    Iso.reset(40); const op = v >> 4, n = v & 15;
    let s = Iso.box(-0.7, -0.7, -0.4, 11.6, 5.6, 0.4, { cls: 'board' });
    for (let k = 0; k < 8; k++) {
      const bit = (v >> (7 - k)) & 1, x = k * 1.25 + (k > 3 ? .5 : 0);
      s += Iso.box(x, 0, 0, 1, 1, bit ? 1.2 : .6, { cls: 'click ' + (k < 4 ? 'as-op ' : 'as-arg ') + (bit ? 'on ' : '') + (pop === k ? 'pop' : ''), id: k, extra: Iso.textL(x + .5, 1, bit ? .6 : .3, 2 ** (3 - (k & 3)), '', 12) });
    }
    s += Iso.box(0.5, 2.6, 0, 9, 1.6, 1, { cls: 'plain', extra: Iso.textL(5, 4.2, .5, `${T.hex(v)} hex  =  ${T.dis(v)}`, 'big', 20) });
    s += Iso.pill(2.4, 0.5, 1.2, `opcode ${op} = ${T.OPS[op] || '???'}`, 'acc', 70) + Iso.pill(7.6, 0.5, 1.2, `operand ${n}`, 'on', 70);
    api.svg(Iso.svg(s, 30));
  }
  // rows: one assembled line each: source label + 8 bit cubes + hex
  function drawRows(api, list, preview) {
    Iso.reset(30); let s = '';
    const all = list.concat(preview && preview.src.trim() ? [preview] : []);
    if (!all.length) { s += Iso.box(-3.4, -0.3, -0.3, 13.6, 1.2, 0.3, { cls: 'board' }) + Iso.pill(3.4, 0.3, 0, 'type an instruction, e.g. LDI 5', 'soft'); }
    all.forEach((r, i) => {
      const y = i * 1.5, gh = r === preview;
      s += `<g opacity="${gh ? .55 : 1}">` + Iso.box(-3.4, y - 0.3, -0.3, 13.8, 1.3, 0.3, { cls: 'board' });
      s += Iso.box(-3.1, y, 0, 2.7, .75, .8, { cls: 'plain', extra: Iso.textL(-1.75, y + .75, .4, r.src.trim().toUpperCase().slice(0, 9), '', 12) });
      if (r.byte == null) s += Iso.pill(4.2, y + .4, .2, '✗ ' + why(r.src), 'soft');
      else for (let k = 0; k < 8; k++) { const bit = (r.byte >> (7 - k)) & 1, x = k * 1.05 + (k > 3 ? .3 : 0); s += Iso.box(x, y + .05, 0, .78, .7, bit ? .75 : .22, { cls: (k < 4 ? 'as-op ' : 'as-arg ') + (bit ? 'on' : '') }); }
      if (r.byte != null) s += Iso.pill(9.7, y + .4, .3, T.hex(r.byte), gh ? 'soft' : 'acc');
      s += '</g>';
    });
    api.svg(Iso.svg(s, 30, 560, 300));
  }

  Course.register(T.fixCode({
    id: 'assembly',
    state: () => ({ enc: 0x1E, al: { mem: Array(16).fill(0), addr: 0, sw: 0x65, outs: null }, lines: ['LDI 5', 'OUT'], cur: 'HLT',
      prog: PRESETS.add.mem.slice(), pdata: PRESETS.add.data.slice(), cpu: T.make(PRESETS.add.mem, PRESETS.add.data), isa: 'x86', row: 0 }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Instructions are just bytes', tag: 'Concept',
        body: `<p>To the CPU, a program is nothing but bytes in memory. The top 4 bits are the <b>opcode</b> (what to do), the bottom 4 the <b>operand</b> (where, or how much).</p>
               <p>That raw form is <b>machine code</b>. Flip the bits, or pick an instruction below, and watch the two views stay in sync.</p>`,
        note: ['Same rule everywhere', 'Every CPU ever made works this way: a fixed table that says which bit patterns mean which operations. The table is called the <b>instruction set</b>.'],
        scene(api) {
          const st = api.st;
          const o = api.overlay(`<select class="as-sel" id="op">${T.OPS.map((m, i) => `<option value="${i}">${T.hex(i, 1)} · ${m}</option>`).join('')}</select><span class="slider">operand <input type="range" id="n" min="0" max="15"><b id="nv"></b></span>`, 'bottom');
          const opS = o.querySelector('#op'), nS = o.querySelector('#n'), nv = o.querySelector('#nv');
          const sync = pop => { const op = st.enc >> 4; opS.value = op <= 10 ? op : ''; nS.value = st.enc & 15; nv.textContent = st.enc & 15; nS.disabled = op <= 10 && !T.ARG[op]; drawEnc(api, st.enc, pop); api.refresh(); };
          opS.onchange = () => { st.enc = (+opS.value << 4) | (T.ARG[+opS.value] ? st.enc & 15 : 0); sync(); };
          nS.oninput = () => { st.enc = (st.enc & 0xF0) | +nS.value; sync(); };
          onClick(api, id => { st.enc ^= 1 << (7 - +id); sync(+id); });
          sync();
        },
        code: st => ({ title: 'Encoding and decoding', lines: ['<span class="c">// encode: pack two nibbles into one byte</span>', `byte    = (<span class="n">${st.enc >> 4}</span> << <span class="n">4</span>) | <span class="n">${st.enc & 15}</span>;   <span class="c">// = 0x${T.hex(st.enc)}</span>`, '', '<span class="c">// decode: unpack them again</span>', `opcode  = byte >> <span class="n">4</span>;     <span class="c">// ${st.enc >> 4} → ${T.OPS[st.enc >> 4] || '???'}</span>`, `operand = byte & <span class="n">0x0F</span>;  <span class="c">// ${st.enc & 15}</span>`], hl: [1, 4] }),
        panel: st => ({ title: 'One instruction', rows: [{ k: 'Binary', v: T.bin(st.enc).replace(/(.{4})/, '$1 ') }, { k: 'Hex', v: T.hex(st.enc) }, { k: 'Decimal', v: st.enc }, { k: 'Assembly', v: T.dis(st.enc), hl: true }, { k: 'Meaning', v: T.MEAN[st.enc >> 4] || 'not an instruction' }] }),
      },
      // 2 ─────────────────────────────
      {
        title: 'Programming with switches', tag: 'Story',
        body: `<p>In 1975 the <b>Altair 8800</b> had no keyboard and no screen. You set 8 toggle switches to a byte, pressed <b>DEPOSIT</b>, and the next memory cell took that byte. Over and over.</p>
               <p>Try it: <code>0110 0101</code> (LDI 5), <code>1010 0000</code> (OUT), <code>0000 0000</code> (HLT), then <b>Run</b>.</p>`,
        note: ['History', 'Bill Gates and Paul Allen\'s first product was BASIC for the Altair. Owners loaded it from paper tape, but first had to toggle in a small loader program by hand.'],
        scene(api) {
          const st = api.st, al = st.al;
          const draw = pop => {
            Iso.reset(36); const v = al.mem[al.addr];
            let s = Iso.box(-0.8, -0.8, -0.4, 12.1, 6.6, 0.4, { cls: 'board' });
            s += Iso.box(-0.4, -0.4, 0, 11.3, 3.3, .15, { cls: 'plain' });
            for (let k = 0; k < 4; k++) { const on = (al.addr >> (3 - k)) & 1; s += Iso.box((k + 4) * 1.3, 0, .15, .8, .8, on ? .45 : .2, { cls: 'as-led ' + (on ? 'on' : '') }); }
            for (let k = 0; k < 8; k++) { const on = (v >> (7 - k)) & 1; s += Iso.box(k * 1.3, 1.6, .15, .8, .8, on ? .45 : .2, { cls: 'as-led ' + (on ? 'on' : '') }); }
            for (let k = 0; k < 8; k++) {
              const on = (al.sw >> (7 - k)) & 1;
              s += Iso.box(k * 1.3 - .05, 3.6, 0, .9, 1.1, .25, { cls: 'plain' });
              s += Iso.box(k * 1.3 + .2, 3.85, .25, .4, .6, on ? 1.1 : .35, { cls: 'click ' + (on ? 'on ' : '') + (pop === k ? 'pop' : ''), id: k });
            }
            s += Iso.pill(11.6, 0.4, .2, 'ADDRESS ' + al.addr, 'soft') + Iso.pill(11.6, 2, .2, `CELL ${al.addr} = ${T.hex(v)} · ${T.dis(v)}`, 'soft') + Iso.pill(11.6, 4.1, .2, 'SWITCHES = ' + T.hex(al.sw), 'acc');
            api.svg(Iso.svg(s, 30)); api.refresh();
          };
          const o = api.overlay(`<button class="sbtn pri" data-a="dep">DEPOSIT → next</button><button class="sbtn" data-a="back">◀ Back one</button><button class="sbtn" data-a="run">▶ Run</button><button class="sbtn" data-a="clr">Clear</button>`, 'bottom');
          o.onclick = e => {
            const a = (e.target.closest('[data-a]') || {}).dataset; if (!a) return;
            if (a.a === 'dep') { al.mem[al.addr] = al.sw; al.addr = (al.addr + 1) & 15; }
            if (a.a === 'back') al.addr = (al.addr + 15) & 15;
            if (a.a === 'clr') { al.mem = Array(16).fill(0); al.addr = 0; al.outs = null; }
            if (a.a === 'run') { const r = quickRun(al.mem, []); al.outs = r; api.toast(r.outs.length ? `💡 The lights show: <b>${r.outs.slice(0, 8).join(', ')}</b>${r.halted ? '' : '…'}` : r.halted ? 'Ran and halted, but nothing was OUT-put' : 'Still running after 200 instructions: a loop?'); }
            draw();
          };
          onClick(api, id => { al.sw ^= 1 << (7 - +id); draw(+id); });
          draw();
        },
        code: st => { const p = T.make(st.al.mem, []); const r = T.listing(p, { hl: st.al.addr }); return { title: 'What\'s in memory now', lines: r.lines, hl: [st.al.addr] }; },
        panel: st => ({ title: 'Front panel', rows: [{ k: 'Address', v: st.al.addr, hl: true }, { k: 'Switches', v: T.bin(st.al.sw).replace(/(.{4})/, '$1 ') }, { k: 'Switches mean', v: T.dis(st.al.sw) }, { k: 'Output', v: st.al.outs ? (st.al.outs.outs.join(' ') || '–') : 'not run yet' }],
          foot: 'One wrong switch and the program does something else entirely. No wonder people wanted a better way.' }),
      },
      // 3 ─────────────────────────────
      {
        title: 'The assembler', tag: 'Play',
        body: `<p>Writing <code>0001 1110</code> is miserable. So we write <code>LDA 14</code> instead and let a program called an <b>assembler</b> translate each line into its byte.</p>
               <p>The short names are <b>mnemonics</b> and the language is <b>assembly</b>. Type a line and press Enter.</p>`,
        note: ['First of its kind', 'Kathleen Booth is credited with designing one of the first assembly languages, in 1947. Before that, people wrote raw numbers.'],
        scene(api) {
          const st = api.st;
          const list = () => st.lines.map(src => ({ src, byte: T.asm(src) }));
          const draw = () => { drawRows(api, list(), { src: st.cur, byte: T.asm(st.cur) }); api.refresh(); };
          const o = api.overlay(`<input class="sinput" id="ain" value="${st.cur}" placeholder="LDA 14" autocomplete="off" spellcheck="false" style="width:200px"><button class="sbtn pri" id="aok">Assemble ⏎</button><button class="sbtn" id="aclr">Clear</button>`, 'top');
          const inp = o.querySelector('#ain');
          const add = () => { if (!inp.value.trim()) return; if (T.asm(inp.value) == null) { api.toast('✗ ' + why(inp.value)); return; } st.lines.push(inp.value.trim().toUpperCase()); if (st.lines.length > 6) st.lines.shift(); st.cur = ''; inp.value = ''; draw(); inp.focus(); };
          inp.oninput = () => { st.cur = inp.value; draw(); };
          inp.onkeydown = e => { if (e.key === 'Enter') add(); };
          o.querySelector('#aok').onclick = add;
          o.querySelector('#aclr').onclick = () => { st.lines = []; draw(); inp.focus(); };
          draw(); setTimeout(() => inp.focus(), 50);
        },
        code: st => ({ title: 'Assembler output (listing)', lines: ['<span class="c">addr  byte  source</span>'].concat(st.lines.map((l, i) => `<span class="c">${String(i).padStart(4, ' ')}</span>  <span class="n">${T.hex(T.asm(l))}</span>    <span class="k">${l.split(' ')[0]}</span> ${l.split(' ')[1] || ''}`),
          st.cur.trim() ? [T.asm(st.cur) != null ? `<span class="c">${String(st.lines.length).padStart(4, ' ')}  ${T.hex(T.asm(st.cur))}    ${st.cur.toUpperCase()}   ← typing</span>` : `<span class="c">   ?  ??    ${st.cur.replace(/</g, '&lt;')}   ← ${why(st.cur)}</span>`] : []), hl: [st.lines.length + 1] }),
        panel: st => ({ title: 'How an assembler works', rows: [{ k: '1. Split', sub: 'name and number', v: 'LDA | 14' }, { k: '2. Look up', sub: 'name in the opcode table', v: 'LDA → 1' }, { k: '3. Pack', sub: 'opcode << 4 | operand', v: '0x1E' }, { k: 'Lines so far', v: st.lines.length, hl: true }],
          foot: 'Real assemblers also let you name addresses (<code>loop:</code>) and work out the numbers for you.' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Write a program', tag: 'Play',
        body: `<p>Here is all of TINY-8's memory as an editor. For each cell, pick an instruction, or <b>data</b> to store a plain number.</p>
               <p>Start from a preset and change things. The box at the top runs your program instantly and shows what it prints.</p>`,
        note: ['Ideas', 'Change the 5 in cell 14. Swap ADD for SUB. Make "Double 21" print 42 twice. Add a JMP and watch it never stop.'],
        scene(api) {
          const st = api.st;
          const opts = (sel, list) => list.map(([v, t]) => `<option value="${v}" ${String(v) === String(sel) ? 'selected' : ''}>${t}</option>`).join('');
          const opList = T.OPS.map((m, i) => [i, m]).concat([['D', 'data']]);
          const draw = () => {
            const r = quickRun(st.prog, st.pdata);
            const res = r.outs.length ? `Quick run prints <b>${r.outs.slice(0, 10).join(', ')}</b>${r.halted ? ' and halts.' : '… and never stops (a loop).'}` : r.halted ? 'Quick run: halts without printing (add an <b>OUT</b>).' : 'Quick run: still going after 200 instructions, with no output.';
            let h = `<div class="as-ed"><div class="as-res">${res}</div>`;
            const cell = k => {
              const v = st.prog[k], d = st.pdata.includes(k), op = v >> 4;
              return `<div class="as-row ${d ? 'data' : ''}" style="grid-column:${k < 8 ? 1 : 2};grid-row:${(k & 7) + 2}"><b>${k}</b><select data-k="${k}" data-f="op">${opts(d ? 'D' : (op <= 10 ? op : 0), opList)}</select>` +
                (d ? `<input type="number" min="0" max="255" value="${v}" data-k="${k}" data-f="v">` : T.ARG[op] ? `<select data-k="${k}" data-f="n">${opts(v & 15, [...Array(16).keys()].map(i => [i, i]))}</select>` : '') + `<code>${T.hex(v)}</code></div>`;
            };
            for (let k = 0; k < 16; k++) h += cell(k);
            api.svg(h + '</div>'); api.refresh();
          };
          api.stage.addEventListener('change', e => {
            const el = e.target, k = +el.dataset.k, f = el.dataset.f; if (!f) return;
            if (f === 'op') { if (el.value === 'D') { if (!st.pdata.includes(k)) st.pdata.push(k); } else { st.pdata = st.pdata.filter(x => x !== k); st.prog[k] = T.enc(+el.value, st.prog[k] & 15); } }
            if (f === 'n') st.prog[k] = (st.prog[k] & 0xF0) | +el.value;
            if (f === 'v') st.prog[k] = Math.max(0, Math.min(255, +el.value | 0));
            T.load(st.cpu, st.prog, st.pdata); draw();
          });
          const o = api.overlay(Object.entries(PRESETS).map(([k, p]) => `<button class="sbtn" data-p="${k}">${p.name}</button>`).join(''), 'bottom');
          o.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const p = PRESETS[b.dataset.p]; st.prog = Array.from({ length: 16 }, (_, i) => p.mem[i] || 0); st.pdata = p.data.slice(); T.load(st.cpu, st.prog, st.pdata); draw(); };
          draw();
        },
        code: st => { const r = T.listing(T.make(st.prog, st.pdata), { hl: -1 }); return { title: 'Your program, as assembly', lines: r.lines, hl: [] }; },
        panel: st => { const r = quickRun(st.prog, st.pdata); return { title: 'Quick run', rows: [{ k: 'Output', v: r.outs.slice(0, 6).join(' ') || '–', hl: true }, { k: 'Instructions run', v: r.n + (r.halted ? '' : '+') }, { k: 'Halts?', v: r.halted ? 'yes' : 'no (loop)' }],
          foot: 'Next step: watch it run on the real TINY-8 board.' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Run it on TINY-8', tag: 'Play',
        body: `<p>Here's your program from the editor, loaded into TINY-8's memory. Every instruction you picked is now a byte in a cell.</p>
               <p>Press <b>Run</b>. The highlighted line in the code panel is the instruction being executed.</p>`,
        note: ['Assembly ↔ machine code', 'The code panel and the board show the same thing: on the left the bytes, on the right their mnemonics. That one-to-one match is what makes assembly different from languages like C.'],
        scene(api) {
          const st = api.st, p = st.cpu;
          if (p.cyc === 0 && p.ph === 0) T.load(p, st.prog, st.pdata);
          const draw = still => { api.svg(T.svg(p, { still })); api.refresh(); };
          T.controls(api, p, draw, { unit: 'instr', speed: 3, base: 3000, stepLabel: 'Step one instruction' });
          draw(false);
        },
        code: st => ({ title: 'Running program', ...T.listing(st.cpu) }),
        panel: st => T.panel(st.cpu),
      },
      // 6 ─────────────────────────────
      {
        title: 'Real assembly: x86 and ARM', tag: 'Deep dive',
        body: `<p>Real CPUs work exactly the same way, just with bigger tables. Here's "add 5 and 7" for three instruction sets. Each cube is one byte.</p>
               <p><b>x86</b> (most PCs) uses instructions of different lengths. <b>ARM</b> (phones, Apple M-series) makes every one 4 bytes. Switch between them.</p>`,
        note: ['Try it yourself', 'On Linux, <code>gcc -c add.c</code> then <code>objdump -d add.o</code> prints exactly this kind of listing: addresses, bytes, and assembly side by side.'],
        scene(api) {
          const st = api.st;
          const draw = () => {
            const isa = ISA[st.isa]; Iso.reset(30); let s = '';
            isa.rows.forEach(([src, bytes], i) => {
              const y = i * 1.55, sel = st.row === i;
              s += Iso.box(-4.6, y - .3, -.3, 10.2, 1.3, .3, { cls: 'board' });
              s += Iso.box(-4.3, y, 0, 3.6, .75, .8, { cls: 'click plain ' + (sel ? 'on' : ''), id: 'r' + i, extra: Iso.textL(-2.5, y + .75, .4, src, '', 11) });
              bytes.forEach((b, k) => s += Iso.box(k * 1.0, y + .02, 0, .82, .72, .7, { cls: 'click ' + (sel ? 'on' : ''), id: 'r' + i, extra: Iso.textL(k + .41, y + .74, .35, b, '', 12) }));
              s += Iso.pill(5.9, y + .4, .2, bytes.length + (bytes.length > 1 ? ' bytes' : ' byte'), sel ? 'acc' : 'soft');
            });
            api.svg(Iso.svg(s, 30, 560, 320)); api.refresh();
          };
          const o = api.overlay(Object.entries(ISA).map(([k, v]) => `<button class="sbtn ${st.isa === k ? 'pri' : ''}" data-i="${k}">${v.name}</button>`).join(''), 'bottom');
          o.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; st.isa = b.dataset.i; st.row = 0; o.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); draw(); };
          onClick(api, id => { st.row = +id.slice(1); draw(); });
          draw();
        },
        code: st => {
          const isa = ISA[st.isa]; let addr = 0;
          const lines = [`<span class="c">$ objdump -d add.o   (${isa.name})</span>`].concat(isa.rows.map(([src, b]) => { const l = `<span class="c">${addr.toString(16).padStart(4, ' ')}:</span>  <span class="n">${b.join(' ').toLowerCase().padEnd(15, ' ')}</span>  <span class="k">${src.split(' ')[0].padEnd(4, ' ')}</span> ${src.split(' ').slice(1).join(' ')}`; addr += b.length; return l; }));
          return { title: 'Disassembly', lines, hl: [st.row + 1] };
        },
        panel: st => { const isa = ISA[st.isa], tot = isa.rows.reduce((a, r) => a + r[1].length, 0); return { title: isa.name, rows: [{ k: 'Instructions', v: isa.rows.length }, { k: 'Total bytes', v: tot, hl: true }, { k: 'Selected', sub: isa.rows[st.row][0], v: isa.rows[st.row][1].join(' ') }], foot: isa.note }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Machine code is bytes; assembly is the same thing with names. Next: making programs that <b>decide</b> and <b>repeat</b>. Want to test yourself? Totally optional.</p>`,
        quiz: [
          { q: 'What does an assembler do?', o: ['Runs the program', 'Turns mnemonics like LDA 14 into bytes', 'Builds the CPU', 'Finds bugs'], a: 1, why: 'Each line of assembly becomes one machine instruction.' },
          { q: 'Assemble <code>STA 13</code> for TINY-8 (STA is opcode 5).', o: ['0x13', '0x5D', '0xD5', '0x513'], a: 1, why: 'Opcode 5 in the top nibble, 13 = D in the bottom: 0x5D.' },
          { q: 'Which is true about x86 and ARM64 instructions?', o: ['Both are always 1 byte', 'x86 lengths vary; ARM64 is always 4 bytes', 'ARM64 lengths vary; x86 is always 4 bytes', 'Both use TINY-8 opcodes'], a: 1, why: 'x86 instructions are 1–15 bytes; ARM64 uses a fixed 32-bit encoding.' },
        ],
        scene(api) { drawRows(api, ['LDA 14', 'LDB 15', 'ADD', 'OUT', 'HLT'].map(src => ({ src, byte: T.asm(src) }))); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Machine code', sub: 'the raw bytes', v: '1E 2F 30' }, { k: 'Assembly', sub: 'names for those bytes', v: 'LDA 14' }, { k: 'Assembler', sub: 'the translator', v: 'text → bytes' }, { k: 'ISA', sub: 'the CPU\'s instruction table', v: 'x86 · ARM' }],
          foot: 'Next up: <b>jumps and loops</b>, the instructions that let programs make decisions.' }),
      },
    ],
  }));
})();
