// Lesson · Instruction Sets: x86, ARM, RISC-V
(() => {
  const css = document.createElement('style');
  css.textContent = `svg .is-t{fill:var(--ink);font:600 12px var(--sans)} svg .is-b{fill:var(--ink);font:800 14px var(--sans)} svg .is-h{fill:var(--ink);font:800 20px var(--mono)}
    svg .is-s{fill:var(--ink2);font:600 11px var(--mono)} svg .is-m{fill:var(--ink);font:700 12px var(--mono)} svg .is-w{fill:#fff;font:800 12px var(--mono)} svg .is-ws{fill:#fff;font:700 10px var(--mono)}
    svg .is-card{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .is-card.act{stroke:var(--accent);stroke-width:2.5} svg .is-card.bad{stroke:var(--bad);stroke-width:2.5}
    svg .is-slot{fill:var(--panel2);stroke:var(--line);stroke-width:1.2} svg .is-ln{stroke:var(--ink3);stroke-width:2;fill:none}
    svg [data-id]{cursor:pointer} svg [data-id]:hover .is-card,svg [data-id]:hover .is-slot{stroke:var(--accent);stroke-width:2.2}
    svg .is-pop{animation:ispop .45s cubic-bezier(.2,1.4,.4,1)} @keyframes ispop{from{transform:scale(.6);opacity:0}} svg .is-pop{transform-box:fill-box;transform-origin:center}`;
  document.head.appendChild(css);
  const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  const K = s => `<span class="k">${s}</span>`, N = s => `<span class="n">${s}</span>`, C = s => `<span class="c">${s}</span>`, S = s => `<span class="s">${s}</span>`;
  const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g); });
  function anim(api, dur, frame, done) {
    let raf, t0 = performance.now(), dead = false;
    const go = () => { if (dead) return; const f = Math.min(1, (performance.now() - t0) / dur); frame(f); if (f < 1) raf = requestAnimationFrame(go); else done && done(); };
    go(); const stop = () => { dead = true; cancelAnimationFrame(raf); }; api.onLeave(stop); return stop;
  }
  const lerp = (a, b, f) => a + (b - a) * f;
  const hex = (v, n = 8) => (v >>> 0).toString(16).toUpperCase().padStart(n, '0');
  const le = w => [w & 255, (w >>> 8) & 255, (w >>> 16) & 255, w >>> 24].map(b => hex(b, 2));
  const IC = { x86: '#e0663e', arm: '#4f86e8', rv: '#16a394' };

  // ---------- 1. the contract ----------
  const BINS = [['x86', 'x86-64'], ['arm', 'AArch64'], ['rv', 'RISC-V']];
  const CHIPS = [['Intel Core i9-14900K', 'x86', 'Raptor Cove cores'], ['AMD Ryzen 9 7950X', 'x86', 'Zen 4 cores'], ['Apple M3', 'arm', 'Apple-designed cores'], ['Raspberry Pi 5', 'arm', 'Arm Cortex-A76 cores'], ['StarFive JH7110', 'rv', 'SiFive U74 cores']];
  const FILE = { x86: 'ELF 64-bit LSB pie executable, x86-64', arm: 'ELF 64-bit LSB pie executable, ARM aarch64', rv: 'ELF 64-bit LSB executable, UCB RISC-V' };
  function contractSVG(c, f) {
    let s = '';
    const bx = 240, by = 24;
    s += `<rect class="is-card act" x="${bx}" y="${by}" width="200" height="64" rx="12"/><text class="is-s" x="${bx + 14}" y="${by + 20}">YOUR PROGRAM (binary)</text><text class="is-h" x="${bx + 100}" y="${by + 50}" text-anchor="middle" style="fill:${IC[c.bin]}">app · ${BINS.find(b => b[0] === c.bin)[1]}</text>`;
    s += `<rect x="20" y="128" width="640" height="40" rx="10" style="fill:var(--accent-soft);stroke:var(--accent)" stroke-dasharray="6 4"/><text class="is-b" x="340" y="153" text-anchor="middle" style="fill:var(--accent-ink)">the ISA: the contract (instructions, registers, encodings, memory rules)</text>`;
    CHIPS.forEach(([n, isa, ua], i) => {
      const x = 20 + i * 130, y = 210, sel = c.chip === i, ok = isa === c.bin;
      s += `<g data-id="c${i}"><rect class="is-card ${sel ? (ok ? 'act' : 'bad') : ''}" x="${x}" y="${y}" width="120" height="150" rx="12"/>`;
      s += `<rect x="${x + 30}" y="${y + 14}" width="60" height="60" rx="8" fill="var(--face-l)"/>`;
      for (let p = 0; p < 5; p++) s += `<rect x="${x + 34 + p * 11}" y="${y + 9}" width="5" height="5" fill="var(--ink3)"/><rect x="${x + 34 + p * 11}" y="${y + 74}" width="5" height="5" fill="var(--ink3)"/>`;
      s += `<text class="is-w" x="${x + 60}" y="${y + 49}" text-anchor="middle" style="fill:${IC[isa]}">${BINS.find(b => b[0] === isa)[1]}</text>`;
      const words = n.split(' '), l1 = words.slice(0, 2).join(' '), l2 = words.slice(2).join(' ');
      s += `<text class="is-t" x="${x + 60}" y="${y + 98}" text-anchor="middle">${l1}</text><text class="is-t" x="${x + 60}" y="${y + 114}" text-anchor="middle">${l2}</text><text class="is-s" x="${x + 60}" y="${y + 136}" text-anchor="middle" style="font-size:9.5px">${ua}</text></g>`;
    });
    if (c.chip >= 0) {
      const x = 80 + c.chip * 130, ok = CHIPS[c.chip][1] === c.bin, g = f;
      const px = lerp(bx + 100, x, Math.min(1, g * 1.4)), py = lerp(by + 64, 210, Math.min(1, g * 1.4));
      if (g < 1) s += `<rect x="${px - 30}" y="${py - 10}" width="60" height="20" rx="5" fill="${IC[c.bin]}"/><text class="is-ws" x="${px}" y="${py + 4}" text-anchor="middle">app</text>`;
      else s += `<text class="is-b" x="340" y="396" text-anchor="middle" style="fill:${ok ? 'var(--accent)' : 'var(--bad)'}">${ok ? `Runs! ${CHIPS[c.chip][0]} implements the ${BINS.find(b => b[0] === c.bin)[1]} contract.` : `exec format error: this chip speaks ${BINS.find(b => b[0] === CHIPS[c.chip][1])[1]}, not ${BINS.find(b => b[0] === c.bin)[1]}.`}</text>`;
    } else s += `<text class="is-t" x="340" y="396" text-anchor="middle">Click a chip to run the program on it. Then switch the binary.</text>`;
    return SVG(680, 420, s);
  }

  // ---------- 2. one add, three encodings ----------
  const ENC = {
    rr: { name: 'a += b (registers)', x86: [['add rax, rbx', [['48', 'REX.W'], ['01', 'opcode'], ['D8', 'ModRM']]]], arm: [['add x0, x0, x1', 0x8B010000]], rv: [['add a0, a0, a1', 0x00B50533]] },
    ri: { name: 'a += 5', x86: [['add rax, 5', [['48', 'REX.W'], ['83', 'opcode'], ['C0', 'ModRM'], ['05', 'imm8']]]], arm: [['add x0, x0, #5', 0x91001400]], rv: [['addi a0, a0, 5', 0x00550513]] },
    rm: { name: 'a += memory[p + 8]', x86: [['add rax, [rbx+8]', [['48', 'REX.W'], ['03', 'opcode'], ['43', 'ModRM'], ['08', 'disp8']]]], arm: [['ldr x9, [x1, #8]', 0xF9400429], ['add x0, x0, x9', 0x8B090000]], rv: [['ld t0, 8(a1)', 0x0085B283], ['add a0, a0, t0', 0x00550533]] },
    big: { name: 'a += 0x12345678', x86: [['add rax, 0x12345678', [['48', 'REX.W'], ['05', 'opcode'], ['78', 'imm32'], ['56', 'imm32'], ['34', 'imm32'], ['12', 'imm32']]]], arm: [['movz x9, #0x5678', 0xD28ACF09], ['movk x9, #0x1234, lsl #16', 0xF2A24689], ['add x0, x0, x9', 0x8B090000]], rv: [['lui t0, 0x12345', 0x123452B7], ['addi t0, t0, 0x678', 0x67828293], ['add a0, a0, t0', 0x00550533]] },
  };
  const FC = { 'REX.W': '#9b6ad6', opcode: '#e0663e', ModRM: '#4f86e8', imm8: '#3fa34d', imm32: '#3fa34d', disp8: '#16a394' };
  function encSVG(e, hov) {
    const E = ENC[e]; let s = '';
    const row = (y, key, label, cnt) => {
      s += `<rect class="is-card" x="20" y="${y}" width="640" height="112" rx="12"/><text class="is-b" x="36" y="${y + 24}" style="fill:${IC[key]}">${label}</text><text class="is-s" x="150" y="${y + 24}">${cnt}</text>`;
    };
    // x86
    const xi = E.x86[0], nb = xi[1].length;
    row(20, 'x86', 'x86-64', `${nb} bytes · variable length (1–15)`);
    s += `<text class="is-m" x="36" y="64" style="font-size:14px">${xi[0]}</text>`;
    xi[1].forEach(([b, f], i) => { const x = 250 + i * 54;
      s += `<g data-id="x${i}"><rect x="${x}" y="44" width="48" height="34" rx="6" fill="${FC[f]}" class="is-pop" style="animation-delay:${i * 60}ms"/><text class="is-w" x="${x + 24}" y="66" text-anchor="middle" style="font-size:14px">${b}</text><text class="is-s" x="${x + 24}" y="94" text-anchor="middle" style="font-size:9.5px">${f}</text></g>`; });
    s += `<text class="is-s" x="36" y="120">${hov != null ? xHelp(e, hov) : 'click a byte to see what it means'}</text>`;
    // arm & rv
    [['arm', 'AArch64', 148], ['rv', 'RISC-V (RV64)', 276]].forEach(([k, lab, y]) => {
      const L = E[k]; row(y, k, lab, `${L.length * 4} bytes · ${L.length} × fixed 32-bit`);
      L.forEach(([asm, w], j) => {
        const yy = y + 44 + j * 22 * (L.length > 2 ? 1 : 1.3);
        s += `<text class="is-m" x="36" y="${yy + 12}">${asm}</text>`;
        le(w).forEach((b, i) => { const x = 250 + (j * 4 + i) * 34 - (L.length > 2 ? 0 : 0);
          const bx = L.length === 1 ? 250 + i * 54 : 250 + i * 40 + 0, by = yy - 2;
          s += `<rect x="${bx}" y="${by}" width="${L.length === 1 ? 48 : 36}" height="${L.length === 1 ? 34 : 18}" rx="5" fill="${IC[k]}" opacity="${0.6 + 0.4 * ((j + 1) % 2)}" class="is-pop" style="animation-delay:${(j * 4 + i) * 40}ms"/><text class="is-w" x="${bx + (L.length === 1 ? 24 : 18)}" y="${by + (L.length === 1 ? 22 : 13)}" text-anchor="middle" style="font-size:${L.length === 1 ? 14 : 11}px">${b}</text>`; });
        s += `<text class="is-s" x="${L.length === 1 ? 470 : 420}" y="${yy + 12}">0x${hex(w)}</text>`;
      });
    });
    return SVG(680, 410, s);
  }
  function xHelp(e, i) {
    const b = ENC[e].x86[0][1][i];
    return { 'REX.W': '0x48 = REX prefix with W=1: "use 64-bit registers". Added by AMD64 in 2003.', opcode: { '01': 'opcode 01: ADD r/m64, r64', '83': 'opcode 83: ADD/SUB/... with an 8-bit immediate (ModRM picks ADD)', '03': 'opcode 03: ADD r64, r/m64', '05': 'opcode 05: ADD RAX, imm32 (a short form just for RAX)' }[b[0]],
      ModRM: { D8: 'ModRM D8 = 11 011 000: register mode, rbx → rax', C0: 'ModRM C0 = 11 000 000: register rax, /0 selects ADD', '43': 'ModRM 43 = 01 000 011: [rbx + disp8] → rax' }[b[0]], imm8: 'immediate byte: the number 5', disp8: 'displacement byte: + 8', imm32: 'imm32, little-endian: 78 56 34 12 = 0x12345678' }[b[1]];
  }

  // ---------- 3. RISC-V builder ----------
  const RN = ['zero', 'ra', 'sp', 'gp', 'tp', 't0', 't1', 't2', 's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 't3', 't4', 't5', 't6'];
  const ROPS = { 0: ['add', 'sub'], 1: ['sll'], 2: ['slt'], 3: ['sltu'], 4: ['xor'], 5: ['srl', 'sra'], 6: ['or'], 7: ['and'] };
  const IOPS = { 0: 'addi', 2: 'slti', 3: 'sltiu', 4: 'xori', 6: 'ori', 7: 'andi' };
  const IMMS = [5, 1, -1, 100, 2047, -2048, 0];
  const rv0 = () => ({ type: 'R', f3: 0, alt: 0, rd: 10, rs1: 11, rs2: 12, imm: 5, last: null });
  const REGV = i => i === 0 ? 0 : [0, 0, 0, 0, 0, 3, 9, 1, 0, 0, 0, 7, 5, 12, 2, 6, 4, 8][i] ?? ((i * 5) % 17);
  function rvWord(r) {
    if (r.type === 'R') return ((r.alt ? 0x20 : 0) << 25 | r.rs2 << 20 | r.rs1 << 15 | r.f3 << 12 | r.rd << 7 | 0x33) >>> 0;
    return (((r.imm & 0xfff) << 20) | r.rs1 << 15 | r.f3 << 12 | r.rd << 7 | 0x13) >>> 0;
  }
  const rvName = r => r.type === 'R' ? (ROPS[r.f3][r.alt] || ROPS[r.f3][0]) : IOPS[r.f3];
  const rvAsm = r => r.type === 'R' ? `${rvName(r)} ${RN[r.rd]}, ${RN[r.rs1]}, ${RN[r.rs2]}` : `${rvName(r)} ${RN[r.rd]}, ${RN[r.rs1]}, ${r.imm}`;
  function rvExec(r) {
    const a = REGV(r.rs1), b = r.type === 'R' ? REGV(r.rs2) : r.imm, n = rvName(r);
    const v = { add: a + b, sub: a - b, sll: a << (b & 63), slt: +(a < b), sltu: +((a >>> 0) < (b >>> 0)), xor: a ^ b, srl: a >>> (b & 31), sra: a >> (b & 31), or: a | b, and: a & b, addi: a + b, slti: +(a < b), sltiu: +((a >>> 0) < (b >>> 0)), xori: a ^ b, ori: a | b, andi: a & b }[n];
    return { a, b, v: r.rd === 0 ? 0 : v };
  }
  const RFIELDS = r => r.type === 'R'
    ? [['funct7', 25, 7, '#9b6ad6'], ['rs2', 20, 5, '#4f86e8'], ['rs1', 15, 5, '#16a394'], ['funct3', 12, 3, '#d1497a'], ['rd', 7, 5, '#e0a21c'], ['opcode', 0, 7, '#e0663e']]
    : [['imm[11:0]', 20, 12, '#3fa34d'], ['rs1', 15, 5, '#16a394'], ['funct3', 12, 3, '#d1497a'], ['rd', 7, 5, '#e0a21c'], ['opcode', 0, 7, '#e0663e']];
  function rvSVG(r) {
    const w = rvWord(r), bw = 19.5, x0 = 28; let s = '';
    s += `<text class="is-s" x="${x0}" y="24">RV32I ${r.type}-TYPE · 32 bits · click any field to change it</text>`;
    for (let b = 31; b >= 0; b -= 1) { if (b % 4 === 3 || b === 31) s += `<text class="is-s" x="${x0 + (31 - b) * bw + bw / 2}" y="44" text-anchor="middle" style="font-size:9px">${b}</text>`; }
    RFIELDS(r).forEach(([n, lo, len, col]) => {
      const x = x0 + (31 - (lo + len - 1)) * bw, wd = len * bw, val = (w >>> lo) & ((1 << len) - 1);
      s += `<g data-id="f${n}"><rect class="is-slot" x="${x}" y="52" width="${wd - 3}" height="86" rx="8" style="fill:color-mix(in srgb,${col} 18%,var(--panel));stroke:${col};stroke-width:${r.last === n ? 3 : 1.5}"/>`;
      for (let i = 0; i < len; i++) { const bit = (val >>> (len - 1 - i)) & 1; s += `<text class="is-m" x="${x + i * bw + bw / 2 - 1}" y="78" text-anchor="middle" style="font-size:14px;fill:${bit ? col : 'var(--ink3)'}">${bit}</text>`; }
      const desc = n === 'opcode' ? (r.type === 'R' ? 'OP (reg-reg)' : 'OP-IMM') : n === 'funct3' ? rvName(r) : n === 'funct7' ? (r.alt ? '0100000' : '0000000') : n[0] === 'i' ? String(r.imm) : n === 'rd' ? `x${r.rd} = ${RN[r.rd]}` : n === 'rs1' ? `x${r.rs1} = ${RN[r.rs1]}` : `x${r.rs2} = ${RN[r.rs2]}`;
      s += `<text class="is-b" x="${x + wd / 2 - 1}" y="106" text-anchor="middle" style="fill:${col};font-size:13px">${n}</text><text class="is-s" x="${x + wd / 2 - 1}" y="126" text-anchor="middle">${n === 'funct7' && r.type === 'R' ? (r.alt ? 'bit 30 = 1' : 'bit 30 = 0') : desc}</text></g>`;
    });
    // output
    s += `<rect class="is-card act" x="${x0}" y="160" width="624" height="96" rx="12"/>`;
    s += `<text class="is-s" x="${x0 + 16}" y="182">ASSEMBLY</text><text class="is-h" x="${x0 + 16}" y="210">${rvAsm(r)}</text>`;
    s += `<text class="is-s" x="${x0 + 400}" y="182">MACHINE CODE</text><text class="is-h" x="${x0 + 400}" y="210" style="fill:var(--accent)">0x${hex(w)}</text>`;
    s += `<text class="is-s" x="${x0 + 16}" y="240">in memory (little-endian): ${le(w).join(' ')}</text>`;
    // execute
    const ex = rvExec(r);
    s += `<text class="is-s" x="${x0}" y="290">EXECUTE IT (sample register values)</text>`;
    const box = (x, lab, v, hl) => s += `<rect class="is-slot" x="${x}" y="300" width="130" height="54" rx="9" ${hl ? 'style="stroke:var(--accent);stroke-width:2.5"' : ''}/><text class="is-s" x="${x + 12}" y="318">${lab}</text><text class="is-h" x="${x + 12}" y="344">${v}</text>`;
    box(x0, RN[r.rs1], ex.a); s += `<text class="is-h" x="${x0 + 150}" y="336">${{ add: '+', sub: '−', addi: '+', xor: '^', xori: '^', or: '|', ori: '|', and: '&', andi: '&', sll: '<<', srl: '>>', sra: '>>', slt: '<?', sltu: '<?', slti: '<?', sltiu: '<?' }[rvName(r)]}</text>`;
    box(x0 + 186, r.type === 'R' ? RN[r.rs2] : 'imm', ex.b); s += `<text class="is-h" x="${x0 + 336}" y="336">→</text>`;
    box(x0 + 372, RN[r.rd], ex.v, true);
    if (r.rd === 0) s += `<text class="is-s" x="${x0 + 372}" y="372">x0 is hardwired to 0: writes vanish</text>`;
    return SVG(680, 390, s);
  }

  // ---------- 4. load/store vs memory operands ----------
  const LS = {
    x86: [['mov rax, [rsi]', 'load', 'rax ← mem[y]', 3], ['add [rdi], rax', 'rmw', 'mem[x] ← mem[x] + rax', 3]],
    rv: [['ld t0, 0(a0)', 'load', 't0 ← mem[x]', 4], ['ld t1, 0(a1)', 'load', 't1 ← mem[y]', 4], ['add t0, t0, t1', 'alu', 't0 ← t0 + t1', 4], ['sd t0, 0(a0)', 'store', 'mem[x] ← t0', 4]],
  };
  const ls0 = () => ({ pc: { x86: 0, rv: 0 }, mem: { x86: { x: 40, y: 2 }, rv: { x: 40, y: 2 } }, reg: { x86: { rax: '?' }, rv: { t0: '?', t1: '?' } }, acc: { x86: 0, rv: 0 }, last: null });
  function lsStep(l, k) {
    const P = LS[k]; if (l.pc[k] >= P.length) return false;
    const m = l.mem[k], R = l.reg[k], i = l.pc[k];
    if (k === 'x86') { if (i === 0) { R.rax = m.y; l.acc[k] += 1; } else { m.x = m.x + R.rax; l.acc[k] += 2; } }
    else { if (i === 0) { R.t0 = m.x; l.acc[k]++; } else if (i === 1) { R.t1 = m.y; l.acc[k]++; } else if (i === 2) R.t0 = R.t0 + R.t1; else { m.x = R.t0; l.acc[k]++; } }
    l.pc[k]++; l.last = [k, i]; return true;
  }
  const MOVE = { x86: [[152, 'm', 48], [48, 'r', 48]], rv: [[48, 'm', 48], [152, 'm', 152], null, [48, 'r', 48]] };
  function lsSVG(l, f) {
    let s = '';
    [['x86', 'x86-64 (CISC)', 20], ['rv', 'RISC-V (RISC)', 350]].forEach(([k, lab, x]) => {
      const P = LS[k];
      s += `<rect class="is-card" x="${x}" y="16" width="310" height="${46 + 4 * 28}" rx="12"/><text class="is-b" x="${x + 14}" y="38" style="fill:${IC[k]}">${lab}</text><text class="is-s" x="${x + 296}" y="38" text-anchor="end">${P.length} instr · ${P.reduce((a, p) => a + p[3], 0)} bytes</text>`;
      P.forEach(([asm, kind, eff], i) => { const y = 50 + i * 28, nx = l.pc[k] === i, dn = l.pc[k] > i;
        if (nx) s += `<rect x="${x + 8}" y="${y}" width="294" height="24" rx="6" style="fill:var(--accent-soft)"/>`;
        s += `<text class="is-m" x="${x + 16}" y="${y + 17}" ${dn ? 'opacity=".45"' : ''}>${nx ? '▶ ' : dn ? '✓ ' : '  '}${asm}</text><text class="is-s" x="${x + 296}" y="${y + 17}" text-anchor="end" ${kind === 'rmw' ? 'style="fill:var(--bad)"' : ''}>${kind === 'rmw' ? 'load+add+store' : kind}</text>`; });
      // registers
      const R = l.reg[k], ry = 200;
      s += `<text class="is-s" x="${x}" y="${ry - 8}">REGISTERS</text>`;
      Object.entries(R).forEach(([n, v], i) => s += `<rect class="is-slot" x="${x + i * 104}" y="${ry}" width="96" height="44" rx="8" ${l.last && l.last[0] === k ? 'style="stroke:' + IC[k] + '"' : ''}/><text class="is-s" x="${x + 10 + i * 104}" y="${ry + 16}">${n}</text><text class="is-h" x="${x + 10 + i * 104}" y="${ry + 38}" style="font-size:16px">${v}</text>`);
      // memory
      const my = 290, m = l.mem[k];
      s += `<text class="is-s" x="${x}" y="${my - 8}">MEMORY</text>`;
      ['x', 'y'].forEach((n, i) => s += `<rect class="is-slot" x="${x + i * 104}" y="${my}" width="96" height="44" rx="8"/><text class="is-s" x="${x + 10 + i * 104}" y="${my + 16}">${n}</text><text class="is-h" x="${x + 10 + i * 104}" y="${my + 38}" style="font-size:16px">${m[n]}</text>`);
      s += `<text class="is-t" x="${x}" y="${my + 70}">memory accesses: ${l.acc[k]} · ${l.pc[k] >= P.length ? 'done ✓ x = 42' : 'step ' + l.pc[k] + ' of ' + P.length}</text>`;
      if (l.last && l.last[0] === k && f < 1) { const mv = MOVE[k][l.last[1]]; if (mv) { const [a, from, b] = mv, y1 = from === 'm' ? my : ry + 44, y2 = from === 'm' ? ry + 44 : my;
        s += `<circle cx="${x + lerp(a, b, f)}" cy="${lerp(y1, y2, f)}" r="8" fill="${IC[k]}" stroke="var(--ink)" stroke-width="1.5"/>`; } }
    });
    return SVG(680, 400, s);
  }

  // ---------- 5. history ----------
  const HIST = [
    [1964, 'IBM System/360', 'c', 'The first family of computers sharing one instruction set: the ISA as a contract, separate from any one machine.'],
    [1978, 'Intel 8086', 'c', 'The ancestor of x86. Variable-length instructions that can work directly on memory.'],
    [1977, 'DEC VAX', 'c', 'Peak CISC: hundreds of instructions, even one (POLY) that evaluates a whole polynomial.'],
    [1980, 'Berkeley RISC', 'r', 'Patterson and Ditzel publish "The Case for the Reduced Instruction Set Computer". RISC-I silicon follows in 1982.'],
    [1981, 'Stanford MIPS', 'r', 'Hennessy\'s team bets on simple instructions and deep pipelines. (He and Patterson share the 2017 Turing Award.)'],
    [1985, 'Acorn ARM1', 'r', 'A tiny RISC chip for a British home computer. Its descendants are in nearly every phone.'],
    [1995, 'Intel Pentium Pro', 'b', 'x86 goes RISC inside: the decoder breaks instructions into micro-ops for an out-of-order core.'],
    [2003, 'AMD Opteron (x86-64)', 'c', 'AMD extends x86 to 64 bits and 16 registers. Intel adopts it.'],
    [2010, 'RISC-V begins', 'r', 'Started at UC Berkeley as a clean, open ISA anyone can implement without a licence.'],
    [2011, 'ARMv8 / AArch64', 'r', 'ARM\'s 64-bit redesign: 31 general registers, fixed 32-bit instructions.'],
    [2020, 'Apple M1', 'r', 'An ARM laptop chip that beats many x86 rivals, running old x86 apps through Rosetta 2 translation.'],
  ].sort((a, b) => a[0] - b[0]);
  const HC = { c: '#e0663e', r: '#16a394', b: '#9b6ad6' };
  const SHORT = { 'IBM System/360': 'System/360', 'Intel 8086': '8086', 'DEC VAX': 'VAX', 'Stanford MIPS': 'MIPS', 'Acorn ARM1': 'ARM1', 'Intel Pentium Pro': 'Pentium Pro', 'AMD Opteron (x86-64)': 'Opteron', 'RISC-V begins': 'RISC-V', 'ARMv8 / AArch64': 'ARMv8' };
  function histSVG(k) {
    const X = y => 40 + (y - 1960) / 65 * 600; let s = '';
    s += `<line class="is-ln" x1="30" x2="650" y1="200" y2="200" style="stroke-width:3"/>`;
    for (let y = 1960; y <= 2020; y += 10) s += `<line class="is-ln" x1="${X(y)}" x2="${X(y)}" y1="194" y2="206"/><text class="is-s" x="${X(y)}" y="224" text-anchor="middle">${y}</text>`;
    const LV = [150, 250, 114, 286, 78, 150, 250, 150, 250, 114, 286];
    HIST.forEach(([y, n, t], i) => { const yy = LV[i], up = yy < 200, sel = i === k;
      s += `<g data-id="h${i}"><line class="is-ln" x1="${X(y)}" x2="${X(y)}" y1="200" y2="${yy + (up ? 8 : -8)}" style="stroke:${HC[t]}"/><circle cx="${X(y)}" cy="200" r="${sel ? 9 : 6}" fill="${HC[t]}" stroke="var(--ink)" stroke-width="${sel ? 2.5 : 1}"/>`;
      s += `<rect x="${X(y) - 54}" y="${yy - 14}" width="108" height="22" rx="6" style="fill:${sel ? HC[t] : 'var(--panel)'};stroke:${HC[t]}"/><text class="${sel ? 'is-ws' : 'is-s'}" x="${X(y)}" y="${yy + 1}" text-anchor="middle" style="font-size:9.5px">${y} ${SHORT[n] || n}</text></g>`; });
    const [y, n, t, d] = HIST[k];
    s += `<rect class="is-card" x="20" y="320" width="640" height="84" rx="12" style="stroke:${HC[t]};stroke-width:2"/><text class="is-b" x="36" y="346" style="fill:${HC[t]}">${y} · ${n}</text>`;
    const words = d.split(' '); let line = '', ly = 368; words.forEach(w => { if ((line + w).length > 92) { s += `<text class="is-t" x="36" y="${ly}">${line}</text>`; ly += 18; line = ''; } line += w + ' '; }); s += `<text class="is-t" x="36" y="${ly}">${line}</text>`;
    [['c', 'CISC'], ['r', 'RISC'], ['b', 'CISC outside, RISC inside']].forEach(([c, l], i) => s += `<circle cx="${40 + i * 120}" cy="30" r="6" fill="${HC[c]}"/><text class="is-s" x="${52 + i * 120}" y="34">${l}</text>`);
    return SVG(680, 420, s);
  }

  // ---------- 6. micro-ops ----------
  const UOPS = [
    ['add rax, rbx', [['alu', 'add rax ← rax + rbx']], 'one simple instruction → one µop'],
    ['add rax, [rbx+8]', [['ld', 'load t ← [rbx+8]'], ['alu', 'add rax ← rax + t']], 'a memory operand splits off a load'],
    ['add [rbx], rax', [['ld', 'load t ← [rbx]'], ['alu', 'add t ← t + rax'], ['sta', 'store-address [rbx]'], ['std', 'store-data t']], 'read-modify-write: four RISC-like jobs'],
    ['push rax', [['sta', 'store-address [rsp−8]'], ['std', 'store-data rax']], 'the stack engine updates rsp on the side'],
    ['cmp rax, rbx ; jne L', [['br', 'compare-and-branch (fused)']], 'macro-fusion: two instructions → one µop'],
    ['rep movsb', [['mc', 'microcode loop…'], ['ld', 'load …'], ['std', 'store …'], ['mc', '… repeat ×n']], 'too complex: the microcode ROM streams µops'],
  ];
  const UC = { alu: '#16a394', ld: '#4f86e8', sta: '#e0a21c', std: '#d1497a', br: '#9b6ad6', mc: '#8a8a90' };
  const PORT = { alu: 'ALU', br: 'ALU', ld: 'Load', sta: 'Store', std: 'Store', mc: 'ALU' };
  function uopSVG(k, f) {
    let s = `<text class="is-s" x="20" y="22">x86 INSTRUCTIONS · click one to decode it</text>`;
    UOPS.forEach(([asm], i) => s += `<g data-id="u${i}"><rect class="is-card ${i === k ? 'act' : ''}" x="20" y="${32 + i * 44}" width="200" height="36" rx="8"/><text class="is-m" x="32" y="${55 + i * 44}">${asm}</text></g>`);
    s += `<rect x="250" y="32" width="90" height="256" rx="12" style="fill:var(--face-l)"/><text class="is-w" x="295" y="150" text-anchor="middle">x86</text><text class="is-w" x="295" y="168" text-anchor="middle">decoders</text>`;
    s += `<text class="is-s" x="370" y="22">µop QUEUE → RISC-LIKE BACK END</text>`;
    if (k >= 0) {
      const [asm, U, why] = UOPS[k];
      const ix = lerp(220, 250, Math.min(1, f * 3)); if (f < 0.33) s += `<rect x="${ix}" y="${40 + k * 44}" width="60" height="20" rx="5" fill="var(--on)"/>`;
      U.forEach(([c, t], j) => { const g = Math.max(0, Math.min(1, (f - 0.33 - j * 0.08) / 0.4)); if (g <= 0) return;
        const x = lerp(340, 370, g), y = 40 + j * 46; s += `<g opacity="${g}"><rect x="${x}" y="${y}" width="200" height="38" rx="8" fill="${UC[c]}"/><text class="is-ws" x="${x + 10}" y="${y + 24}" style="font-size:11px">${t}</text></g>`;
        if (g >= 1) s += `<line class="is-ln" x1="${x + 200}" y1="${y + 19}" x2="590" y2="${y + 19}" stroke-dasharray="4 3"/><text class="is-s" x="596" y="${y + 23}">${PORT[c]} port</text>`; });
      s += `<text class="is-b" x="20" y="320">${asm}: ${U.length + ' µop' + (U.length > 1 ? 's' : '')}${k === 5 ? ' (and many more)' : ''}</text><text class="is-t" x="20" y="342">${why}</text>`;
    }
    s += `<text class="is-s" x="20" y="380">Decoded µops are kept in a µop cache, so hot loops skip the expensive x86 decoders entirely.</text>`;
    return SVG(680, 400, s);
  }

  // ---------- 7. licences ----------
  const CO = [['Intel', 'x86', 'owns x86 and designs its own cores'], ['AMD', 'x86', 'x86 through a cross-licence with Intel; owns x86-64'], ['Apple', 'arm', 'Arm architecture licence: designs its own cores (M-series, A-series)'], ['Qualcomm', 'arm', 'architecture licence (Oryon cores) and also licenses Arm\'s cores'], ['Raspberry Pi', 'arm', 'Broadcom chip using ready-made Arm Cortex cores'], ['SiFive', 'rv', 'designs and sells RISC-V cores; no ISA licence fee needed'], ['Espressif', 'rv', 'ESP32-C3 microcontroller with a RISC-V core'], ['Western Digital', 'rv', 'built its own RISC-V cores for storage controllers and open-sourced them']];
  const LIC = { x86: ['x86', 'Closed. Owned by Intel; AMD (and a few others) by cross-licence. Effectively no new entrants.'], arm: ['Arm', 'Licensed. Buy ready-made Cortex cores, or an architecture licence to design your own. Royalties per chip.'], rv: ['RISC-V', 'Open standard (RISC-V International). Anyone may implement it free; opcode space is reserved for custom instructions.'] };
  function licSVG(placed, sel) {
    let s = '';
    ['x86', 'arm', 'rv'].forEach((k, i) => { const x = 20 + i * 216;
      s += `<rect class="is-card" x="${x}" y="16" width="208" height="236" rx="12" style="stroke:${IC[k]};stroke-width:2"/><text class="is-b" x="${x + 104}" y="40" text-anchor="middle" style="fill:${IC[k]}">${LIC[k][0]}</text>`;
      const words = LIC[k][1].split(' '); let line = '', ly = 60; words.forEach(w => { if ((line + w).length > 28) { s += `<text class="is-s" x="${x + 12}" y="${ly}" style="fill:var(--ink)">${line}</text>`; ly += 15; line = ''; } line += w + ' '; }); s += `<text class="is-s" x="${x + 12}" y="${ly}" style="fill:var(--ink)">${line}</text>`;
      CO.map((c, j) => [c, j]).filter(([c, j]) => c[1] === k && placed.has(j)).forEach(([c, j], m) => s += `<rect x="${x + 12 + (m % 2) * 94}" y="${150 + Math.floor(m / 2) * 34}" width="88" height="28" rx="7" fill="${IC[k]}" class="${j === sel ? 'is-pop' : ''}"/><text class="is-ws" x="${x + 56 + (m % 2) * 94}" y="${168 + Math.floor(m / 2) * 34}" text-anchor="middle">${c[0]}</text>`);
    });
    s += `<text class="is-s" x="20" y="278">CHIP MAKERS · click one to see which ISA it builds on</text>`;
    CO.forEach(([n], j) => { if (placed.has(j)) return; const x = 20 + (j % 4) * 162, y = 288 + Math.floor(j / 4) * 40;
      s += `<g data-id="o${j}"><rect class="is-slot" x="${x}" y="${y}" width="154" height="32" rx="8"/><text class="is-m" x="${x + 77}" y="${y + 21}" text-anchor="middle">${n}</text></g>`; });
    s += `<text class="is-t" x="20" y="390">${sel >= 0 ? `${CO[sel][0]}: ${CO[sel][2]}.` : ''}</text>`;
    return SVG(680, 404, s);
  }

  // ---------- 8. where do instructions start ----------
  const XS = ['48', '01', 'D8', '48', '83', 'C0', '05', '48', '03', '43', '08', '48', '05', '78', '56', '34', '12'], XL = [3, 4, 4, 6];
  const RS = [0x00B50533, 0x00550513, 0x0085B283, 0x00550533].flatMap(le);
  function bndSVG(b) {
    let s = '';
    const row = (y, lab, bytes, lens, n, col) => {
      s += `<text class="is-b" x="20" y="${y - 10}" style="fill:${col}">${lab}</text>`;
      let at = 0; const starts = new Set(); lens.slice(0, n).forEach(l => { starts.add(at); at += l; }); if (n) starts.add(at);
      bytes.forEach((v, i) => { const x = 20 + i * 38, done = i < at; s += `<rect x="${x}" y="${y}" width="34" height="34" rx="5" style="fill:${done ? col : 'var(--panel2)'};stroke:var(--line)" opacity="${done ? 0.85 : 1}"/><text class="${done ? 'is-w' : 'is-m'}" x="${x + 17}" y="${y + 22}" text-anchor="middle">${v}</text>`;
        if (starts.has(i)) s += `<line x1="${x - 2}" x2="${x - 2}" y1="${y - 6}" y2="${y + 40}" stroke="var(--bad)" stroke-width="3"/>`; });
      if (starts.has(bytes.length)) s += `<line x1="${18 + bytes.length * 38}" x2="${18 + bytes.length * 38}" y1="${y - 6}" y2="${y + 40}" stroke="var(--bad)" stroke-width="3"/>`;
    };
    row(60, `x86-64: ${b.x} of 4 found · each length depends on the bytes before`, XS, XL, b.x, IC.x86);
    row(170, 'RISC-V: boundaries every 4 bytes, all known at once', RS, [4, 4, 4, 4], b.r, IC.rv);
    s += `<text class="is-t" x="20" y="250">${b.x < 4 ? 'x86 must decode an instruction\'s prefix, opcode and ModRM just to learn where the next one starts.' : 'Found them all, but only one after another. Real x86 chips pre-decode lengths and cache µops to cope.'}</text>`;
    s += `<text class="is-t" x="20" y="272">A fixed-length ISA lets a chip decode 8 or more instructions per cycle side by side.</text>`;
    return SVG(680, 300, s);
  }

  Course.register({
    id: 'isa',
    state: () => ({ c: { bin: 'x86', chip: -1 }, enc: 'rr', hov: null, rv: rv0(), ls: ls0(), h: 0, u: -1, placed: new Set(), sel: -1, b: { x: 0, r: 0 } }),
    steps: [
      {
        title: 'The contract', tag: 'Concept',
        body: `<p>An <b>instruction set architecture (ISA)</b> is the contract between software and hardware: which instructions exist, which registers, how they're encoded in bytes. Remember TINY-8's 11 opcodes? Same idea, much bigger.</p>
               <p>Any chip that honours the contract runs the same binary, however different its insides.</p>`,
        note: ['Two words', 'The <b>ISA</b> is the promise. The <b>microarchitecture</b> is how one chip keeps it: Intel\'s and AMD\'s cores look nothing alike inside, yet run identical x86-64 programs.'],
        scene(api) {
          const st = api.st; let stop = null;
          const draw = (f = 1) => api.svg(contractSVG(st.c, f));
          const ov = api.overlay(BINS.map(([k, n]) => `<button class="sbtn ${st.c.bin === k ? 'pri' : ''}" data-b="${k}">Build for ${n}</button>`).join(''), 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop && stop(); st.c.bin = b.dataset.b; st.c.chip = -1; ov.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          onId(api, id => { stop && stop(); st.c.chip = +id.slice(1); api.refresh(); stop = anim(api, 700, f => draw(f), () => { draw(1); const chip = CHIPS[st.c.chip];
            if (chip[1] !== st.c.bin && chip[0] === 'Apple M3' && st.c.bin === 'x86') api.toast('Not natively, but macOS\'s Rosetta 2 can translate x86-64 code to ARM.'); }); });
          draw();
        },
        code: st => ({ title: 'Same C, three contracts', lines: [C('# compile for each ISA'), `$ ${st.c.bin === 'x86' ? 'gcc' : st.c.bin === 'arm' ? 'aarch64-linux-gnu-gcc' : 'riscv64-linux-gnu-gcc'} -O2 -o app app.c`, '', '$ file app', `app: ${FILE[st.c.bin]}, ...`, '', '$ uname -m       ' + C('# what this machine speaks'), st.c.chip >= 0 ? { x86: 'x86_64', arm: 'aarch64', rv: 'riscv64' }[CHIPS[st.c.chip][1]] : C('# pick a chip')], hl: [1, 4] }),
        panel: st => ({ title: 'Compatibility', rows: [{ k: 'Binary', v: BINS.find(b => b[0] === st.c.bin)[1] }, { k: 'Chip', v: st.c.chip >= 0 ? CHIPS[st.c.chip][0] : '–' }, { k: 'Runs?', v: st.c.chip < 0 ? '–' : CHIPS[st.c.chip][1] === st.c.bin ? 'yes' : 'no', hl: st.c.chip >= 0 }], foot: 'Source code is portable; machine code is tied to one ISA.' }),
      },
      {
        title: 'One add, three encodings', tag: 'Play',
        body: `<p>The same idea, "add these", in three real ISAs. <b>x86-64</b> packs instructions into <b>1 to 15 bytes</b> of prefixes, opcode, ModRM and immediates. <b>AArch64</b> always uses <b>4 bytes</b>, and base <b>RISC-V</b> does too (its optional C extension adds 2-byte forms).</p>
               <p>Switch the operation. Fixed-length ISAs need extra instructions for memory or big numbers.</p>`,
        note: ['Compact too', 'RISC-V\'s optional C extension adds 16-bit forms: <code>c.add a0, a1</code> is <code>0x952E</code>. Arm\'s 32-bit Thumb mode did the same.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(encSVG(st.enc, st.hov));
          const ov = api.overlay(Object.entries(ENC).map(([k, e]) => `<button class="sbtn ${st.enc === k ? 'pri' : ''}" data-e="${k}">${e.name}</button>`).join(''), 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.enc = b.dataset.e; st.hov = null; ov.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x === b)); draw(); api.refresh(); });
          onId(api, id => { st.hov = +id.slice(1); draw(); api.refresh(); });
          draw();
        },
        code: st => { const E = ENC[st.enc]; return { title: 'objdump -d, three ways', lines: [C('# x86-64'), `${E.x86[0][1].map(b => b[0].toLowerCase()).join(' ').padEnd(20)}${K(E.x86[0][0])}`, '', C('# AArch64'), ...E.arm.map(([a, w]) => `${hex(w).toLowerCase()}    ${K(a)}`), '', C('# RISC-V'), ...E.rv.map(([a, w]) => `${hex(w).toLowerCase()}    ${K(a)}`)], hl: [1] }; },
        panel: st => { const E = ENC[st.enc]; return { title: E.name, rows: [{ k: 'x86-64', v: E.x86[0][1].length + ' B · 1 instr' }, { k: 'AArch64', v: E.arm.length * 4 + ' B · ' + E.arm.length + ' instr' }, { k: 'RISC-V', v: E.rv.length * 4 + ' B · ' + E.rv.length + ' instr' }], foot: 'Bytes are shown in memory order (little-endian). objdump prints ARM/RISC-V as whole 32-bit words.' }; },
      },
      {
        title: 'Build a RISC-V instruction', tag: 'Play',
        body: `<p>RISC-V packs every instruction into the same few <b>formats</b>. In the R-type: <b>opcode</b> says "register op", <b>rd</b> is the destination, <b>rs1</b>/<b>rs2</b> the sources, <b>funct3</b> and <b>funct7</b> pick the exact operation.</p>
               <p>Click fields to build your own instruction and watch the hex change. Try flipping funct7.</p>`,
        note: ['Designed to decode', 'rs1, rs2 and rd sit in the <b>same bit positions</b> in every format, so the chip can start reading registers before it even knows what the instruction is.'],
        scene(api) {
          const st = api.st, r = st.rv;
          const draw = () => api.svg(rvSVG(r));
          const ops = ['add', 'sub', 'and', 'or', 'xor', 'slt', 'sll', 'addi'];
          const ov = api.overlay(ops.map(o => `<button class="sbtn ${rvName(r) === o ? 'pri' : ''}" data-o="${o}">${o}</button>`).join(''), 'bottom');
          const sync = () => ov.querySelectorAll('button').forEach(x => x.classList.toggle('pri', x.dataset.o === rvName(r)));
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const o = b.dataset.o;
            if (o === 'addi') { r.type = 'I'; r.f3 = 0; } else { r.type = 'R'; const f = +Object.keys(ROPS).find(k => ROPS[k].includes(o)); r.f3 = f; r.alt = ROPS[f].indexOf(o); }
            r.last = 'funct3'; sync(); draw(); api.refresh(); });
          onId(api, id => { const n = id.slice(1); r.last = n;
            if (n === 'rd') r.rd = (r.rd + 1) % 32; else if (n === 'rs1') r.rs1 = (r.rs1 + 1) % 32; else if (n === 'rs2') r.rs2 = (r.rs2 + 1) % 32;
            else if (n === 'funct3') { const keys = r.type === 'R' ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 2, 3, 4, 6, 7]; r.f3 = keys[(keys.indexOf(r.f3) + 1) % keys.length]; if (!ROPS[r.f3][r.alt]) r.alt = 0; }
            else if (n === 'funct7') { if (ROPS[r.f3].length > 1) { r.alt ^= 1; api.toast(`One bit (bit 30) turned ${ROPS[r.f3][1 - r.alt]} into ${ROPS[r.f3][r.alt]}.`); } else api.toast(`${ROPS[r.f3][0]} has no alternate form: funct7 stays 0.`); }
            else if (n === 'opcode') { r.type = r.type === 'R' ? 'I' : 'R'; if (r.type === 'I' && IOPS[r.f3] === undefined) r.f3 = 0; r.alt = 0; }
            else if (n[0] === 'i') r.imm = IMMS[(IMMS.indexOf(r.imm) + 1) % IMMS.length];
            sync(); draw(); api.refresh(); });
          draw();
        },
        code: st => { const r = st.rv, w = rvWord(r); return { title: 'Encoding it by hand', lines: r.type === 'R' ? [C('// R-type: funct7 rs2 rs1 funct3 rd opcode'), `insn = (${N('0x' + (r.alt ? '20' : '00'))} << ${N(25)})   ${C('// funct7')}`, `     | (${N(r.rs2)} << ${N(20)})     ${C('// rs2 = ' + RN[r.rs2])}`, `     | (${N(r.rs1)} << ${N(15)})     ${C('// rs1 = ' + RN[r.rs1])}`, `     | (${N(r.f3)} << ${N(12)})      ${C('// funct3')}`, `     | (${N(r.rd)} << ${N(7)})      ${C('// rd = ' + RN[r.rd])}`, `     | ${N('0x33')};           ${C('// opcode OP')}`, `${C('// = 0x' + hex(w))}`]
          : [C('// I-type: imm[11:0] rs1 funct3 rd opcode'), `insn = ((${N(r.imm)} & ${N('0xfff')}) << ${N(20)})`, `     | (${N(r.rs1)} << ${N(15)})     ${C('// rs1 = ' + RN[r.rs1])}`, `     | (${N(r.f3)} << ${N(12)})      ${C('// funct3')}`, `     | (${N(r.rd)} << ${N(7)})      ${C('// rd = ' + RN[r.rd])}`, `     | ${N('0x13')};           ${C('// opcode OP-IMM')}`, `${C('// = 0x' + hex(w))}`], hl: r.type === 'R' ? [{ funct7: 1, rs2: 2, rs1: 3, funct3: 4, rd: 5, opcode: 6 }[r.last] ?? 7] : [{ 'imm[11:0]': 1, rs1: 2, funct3: 3, rd: 4, opcode: 5 }[r.last] ?? 6] }; },
        panel: st => { const r = st.rv, ex = rvExec(r); return { title: 'Your instruction', rows: [{ k: 'Assembly', v: rvAsm(r) }, { k: 'Hex', v: '0x' + hex(rvWord(r)), hl: true }, { k: 'Format', v: r.type + '-type' }, { k: 'Result', v: `${RN[r.rd]} = ${ex.v}` }], foot: 'Real RV32I has 6 formats (R, I, S, B, U, J) and about 40 instructions in total.' }; },
      },
      {
        title: 'Load/store vs memory operands', tag: 'Concept',
        body: `<p>RISC ISAs are <b>load/store</b>: arithmetic only touches <b>registers</b>, and only <code>ld</code>/<code>sd</code> touch memory. x86 lets one instruction read memory, add, and write back.</p>
               <p>Step both through <code>x = x + y</code>. Fewer instructions isn't the same as less work.</p>`,
        note: ['Registers', 'To make load/store work, RISC ISAs carry more registers: x86-64 has <b>16</b> general registers, AArch64 <b>31</b>, RISC-V <b>32</b> (with <code>x0</code> wired to zero).'],
        scene(api) {
          const st = api.st; let stop = null;
          const draw = (f = 1) => api.svg(lsSVG(st.ls, f));
          const ov = api.overlay(`<button class="sbtn pri" data-a="both">Step both</button><button class="sbtn" data-a="x86">Step x86</button><button class="sbtn" data-a="rv">Step RISC-V</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop && stop(); const a = b.dataset.a;
            if (a === 'reset') { st.ls = ls0(); draw(); api.refresh(); return; }
            const ks = a === 'both' ? ['x86', 'rv'] : [a]; let any = false; ks.forEach(k => { if (lsStep(st.ls, k)) any = true; });
            if (!any) { api.toast('Both are done: x = 42 either way. Reset to replay.'); return; }
            if (st.ls.last[0] === 'x86' && st.ls.last[1] === 1 || (a === 'both' && st.ls.pc.x86 === 2 && st.ls.pc.rv === 2)) api.toast('One x86 instruction: read memory, add, write memory.');
            api.refresh(); stop = anim(api, 500, f => draw(f), () => draw(1)); });
          draw();
        },
        code: st => ({ title: 'x = x + y', lines: [C('// C'), `x = x + y;`, '', C('; x86-64: rdi = &x, rsi = &y'), `${K('mov')} rax, [rsi]`, `${K('add')} [rdi], rax     ${C('; memory operand')}`, '', C('# RISC-V: a0 = &x, a1 = &y'), `${K('ld')}  t0, 0(a0)`, `${K('ld')}  t1, 0(a1)`, `${K('add')} t0, t0, t1`, `${K('sd')}  t0, 0(a0)`], hl: [...(st.ls.pc.x86 < 2 ? [4 + st.ls.pc.x86] : []), ...(st.ls.pc.rv < 4 ? [8 + st.ls.pc.rv] : [])] }),
        panel: st => ({ title: 'Work done', rows: [{ k: 'x86 instructions', v: st.ls.pc.x86 + ' / 2' }, { k: 'x86 memory accesses', v: st.ls.acc.x86 }, { k: 'RISC-V instructions', v: st.ls.pc.rv + ' / 4' }, { k: 'RISC-V memory accesses', v: st.ls.acc.rv }], foot: 'Same three memory accesses either way. Inside, the x86 chip splits that add into RISC-like pieces (two steps ahead).' }),
      },
      {
        title: 'CISC vs RISC', tag: 'Story',
        body: `<p>In the 1970s memory was tiny and compilers weak, so ISAs grew rich, complex instructions: <b>CISC</b>. Around 1980, Berkeley and Stanford argued the opposite: a few <b>simple, fixed-size</b> instructions a pipeline can race through: <b>RISC</b>.</p>
               <p>Click through the history. Today the line is blurry.</p>`,
        note: ['Who won?', 'Both, sort of. x86 kept its CISC contract for compatibility but became RISC-like inside. ARM, the RISC design, ships in billions of chips a year.'],
        scene(api) {
          const st = api.st; let timer = null;
          const draw = () => api.svg(histSVG(st.h));
          const ov = api.overlay(`<button class="sbtn pri" data-a="play">▶ Play the history</button><button class="sbtn" data-a="prev">◀</button><button class="sbtn" data-a="next">▶</button>`, 'bottom');
          const stopT = () => { clearInterval(timer); timer = null; };
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stopT();
            if (b.dataset.a === 'play') { st.h = 0; draw(); api.refresh(); timer = setInterval(() => { if (st.h >= HIST.length - 1) return stopT(); st.h++; draw(); api.refresh(); }, 2200); return; }
            st.h = (st.h + (b.dataset.a === 'next' ? 1 : HIST.length - 1)) % HIST.length; draw(); api.refresh(); });
          onId(api, id => { stopT(); st.h = +id.slice(1); draw(); api.refresh(); });
          api.onLeave(stopT); draw();
        },
        code: st => ({ title: 'The same idea, then and now', lines: [C('; VAX (CISC, 1977): one instruction'), `${K('POLYF')} x, #3, coeffs   ${C('; whole polynomial')}`, '', C('# RISC-V (RISC): a loop of simple steps'), `loop: ${K('fmul.s')} f0, f0, f1   ${C('# acc *= x')}`, `      ${K('flw')}    f2, 0(a0)`, `      ${K('fadd.s')} f0, f0, f2   ${C('# acc += c[i]')}`, `      ${K('addi')}   a0, a0, 4`, `      ${K('bne')}    a0, a1, loop`], hl: HIST[st.h][2] === 'r' ? [4, 5, 6, 7, 8] : [1] }),
        panel: st => ({ title: HIST[st.h][0] + '', rows: [{ k: 'Event', v: HIST[st.h][1] }, { k: 'Camp', v: { c: 'CISC', r: 'RISC', b: 'hybrid' }[HIST[st.h][2]], hl: true }] }),
      },
      {
        title: 'Micro-ops: RISC inside x86', tag: 'Deep dive',
        body: `<p>Since the Pentium Pro (1995), x86 chips <b>translate</b> as they go. The front-end <b>decoders</b> break each x86 instruction into simple <b>micro-ops (µops)</b>, which the <a href="#/modern">out-of-order</a> back end schedules onto ALU, load and store ports.</p>
               <p>Click instructions to decode them.</p>`,
        note: ['Illustrative', 'Exact µop counts differ by chip generation; <a href="https://uops.info" target="_blank" rel="noopener">uops.info</a> measures them. Modern ARM cores split some instructions into µops too.'],
        scene(api) {
          const st = api.st; let stop = null;
          const draw = (f = 1) => api.svg(uopSVG(st.u, f));
          onId(api, id => { stop && stop(); st.u = +id.slice(1); api.refresh(); stop = anim(api, 1300, f => draw(f), () => { draw(1); if (st.u === 4) api.toast('Macro-fusion: compare + branch become a single µop.'); }); });
          draw();
        },
        code: st => st.u < 0 ? { title: 'Decode', lines: [C('// click an instruction')] } : { title: 'Decode: ' + UOPS[st.u][0], lines: [C('; x86 instruction'), K(UOPS[st.u][0]), '', C('; µops (simplified)'), ...UOPS[st.u][1].map(([c, t]) => `  ${t}`)], hl: UOPS[st.u][1].map((_, i) => 4 + i) },
        panel: st => ({ title: 'Front end', rows: [{ k: 'Instruction', v: st.u >= 0 ? UOPS[st.u][0] : '–' }, { k: 'µops', v: st.u >= 0 ? (st.u === 5 ? 'many' : UOPS[st.u][1].length) : '–', hl: true }, { k: 'Source', v: st.u === 5 ? 'microcode ROM' : st.u >= 0 ? 'hardware decoder' : '–' }], foot: 'Recent cores decode 4–8 x86 instructions per cycle, and a µop cache feeds hot loops without decoding at all.' }),
      },
      {
        title: 'Who may build one?', tag: 'Big idea',
        body: `<p>An ISA is also <b>intellectual property</b>. <b>x86</b> is closed: only Intel, AMD and a few licensees. <b>Arm</b> is licensed: buy ready-made cores, or a licence to design your own. <b>RISC-V</b> is an <b>open standard</b>: anyone can build one, royalty-free.</p>
               <p>Sort the chip makers into their camps.</p>`,
        note: ['Why open matters', 'An open ISA lets universities, start-ups and whole countries build CPUs without permission, and add their own instructions in reserved opcode space.'],
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(licSVG(st.placed, st.sel));
          const ov = api.overlay(`<button class="sbtn" data-a="all">Sort them all</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'all') CO.forEach((_, j) => st.placed.add(j)); else { st.placed.clear(); st.sel = -1; } draw(); api.refresh(); });
          onId(api, id => { const j = +id.slice(1); st.placed.add(j); st.sel = j; draw(); api.refresh(); });
          draw();
        },
        code: st => ({ title: 'Peek at your own CPU (Linux)', lines: ['$ lscpu | head -3', 'Architecture:   x86_64', 'CPU op-mode(s): 32-bit, 64-bit', '', C('# on a RISC-V board:'), '$ cat /proc/cpuinfo | grep isa', 'isa : rv64imafdc', C('#  i=integer m=multiply a=atomics'), C('#  f,d=float c=compressed')], hl: st.sel >= 0 && CO[st.sel][1] === 'rv' ? [6] : [1] }),
        panel: st => ({ title: 'Licence models', rows: [{ k: 'x86', v: 'closed' }, { k: 'Arm', v: 'licensed + royalties' }, { k: 'RISC-V', v: 'open, free', hl: true }, { k: 'Sorted', v: st.placed.size + ' / ' + CO.length }] }),
      },
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>The ISA is the contract; microarchitecture keeps it. x86 is variable-length CISC that turns into µops; AArch64 and RISC-V are fixed-length load/store RISC. One last toy: find where each instruction starts. Next: how chips themselves are <b>designed in code</b>.</p>`,
        scene(api) {
          const st = api.st;
          const draw = () => api.svg(bndSVG(st.b));
          const ov = api.overlay(`<button class="sbtn pri" data-a="x">Decode next x86 length</button><button class="sbtn" data-a="r">Split RISC-V</button><button class="sbtn" data-a="reset">Reset</button>`, 'bottom');
          ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
            if (a === 'x') st.b.x = Math.min(4, st.b.x + 1); else if (a === 'r') { st.b.r = 4; api.toast('All four at once: every 4 bytes.'); } else st.b = { x: 0, r: 0 };
            draw(); api.refresh(); });
          draw();
        },
        panel: st => ({ title: 'Decoding', rows: [{ k: 'x86 found', v: st.b.x + ' / 4' }, { k: 'RISC-V found', v: st.b.r + ' / 4' }] }),
        quiz: [
          { q: 'What does an ISA define?', o: ['The clock speed of a CPU', 'The instructions, registers and encodings software can rely on', 'How many cores a chip has', 'The size of the caches'], a: 1, why: 'It\'s the software-visible contract. Clock speed, cores and caches are microarchitecture choices.' },
          { q: 'In RISC-V, what turns add into sub?', o: ['A different opcode', 'Bit 30 (in funct7)', 'Swapping rs1 and rs2', 'The rd field'], a: 1, why: 'add and sub share opcode and funct3; funct7 = 0100000 (bit 30 set) selects sub.' },
          { q: 'Why do modern x86 chips decode instructions into µops?', o: ['To save memory', 'So a RISC-like out-of-order core can schedule simple pieces', 'Because x86 is fixed-length', 'To run ARM code'], a: 1, why: 'Complex x86 instructions become simple load, ALU and store µops that the back end can reorder and run in parallel.' },
        ],
      },
    ],
  });
})();
