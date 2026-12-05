// OS course · eBPF: Programming the Kernel
(() => {
  // Shared helpers for the "Kernel Internals" unit. Every lesson in the unit carries this guarded copy,
  // because load order is not guaranteed.
  window.OSKI = window.OSKI || (() => {
    if (!document.getElementById('ki-css')) {
      const css = document.createElement('style'); css.id = 'ki-css';
      css.textContent = `svg .ki-t{fill:var(--ink);font:600 12px var(--sans)} svg .ki-b{fill:var(--ink);font:800 14px var(--sans)} svg .ki-h{fill:var(--ink);font:800 17px var(--sans)}
        svg .ki-s{fill:var(--ink2);font:600 11px var(--mono)} svg .ki-m{fill:var(--ink);font:700 12px var(--mono)} svg .ki-w{fill:#fff;font:700 12px var(--mono)} svg .ki-wb{fill:#fff;font:800 14px var(--sans)}
        svg .ki-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .ki-r.alt{fill:var(--panel2)} svg .ki-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
        svg .ki-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .ki-r.full{fill:var(--accent);stroke:var(--accent)} svg .ki-r.hot{fill:var(--on);stroke:var(--on)}
        svg .ki-r.bad{fill:var(--bad);stroke:var(--bad)} svg .ki-r.badsoft{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
        svg .ki-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .ki-r.grey{fill:var(--ink3);stroke:var(--ink3)}
        svg .ki-r.soft{fill:color-mix(in srgb,var(--accent) 35%,var(--panel));stroke:none} svg .ki-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
        svg .ki-r.term{fill:#1b1d22;stroke:#30333a}
        svg .ki-tt{fill:#d7dae0;font:600 11.5px var(--mono)} svg .ki-tg{fill:#7fd6a0;font:700 11.5px var(--mono)} svg .ki-ty{fill:#f0c674;font:600 11.5px var(--mono)}
        svg .ki-tr{fill:#ff8a80;font:700 11.5px var(--mono)} svg .ki-tc{fill:#8b9099;font:600 11.5px var(--mono)}
        svg .ki-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .ki-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:ki-flow .5s linear infinite}
        svg .ki-l.acc{stroke:var(--accent);stroke-width:2.5} svg .ki-l.bad{stroke:var(--bad);stroke-width:2.5} svg .ki-l.thin{stroke-width:1;stroke:var(--line)} svg .ki-l.dash{stroke-dasharray:5 4}
        svg [data-id]{cursor:pointer} svg g[data-id]:hover .ki-r{stroke:var(--accent);stroke-width:2.5}
        a.ki-a{color:var(--accent);font-weight:700}
        svg .ki-pop{animation:ki-pop .35s ease-out} @keyframes ki-pop{from{opacity:0}}
        @keyframes ki-flow{to{stroke-dashoffset:-14}} @keyframes ki-blink{50%{opacity:.2}} svg .ki-blink{animation:ki-blink 1s step-end infinite}`;
      document.head.appendChild(css);
    }
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="ki-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="ki-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="ki-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker></defs>${s}</svg>`;
    const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="ki-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, c = 'ki-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="ki-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    const P = (d, c = '', ex = '') => `<path class="ki-l ${c}" d="${d}" ${ex}/>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const fmt = n => Math.round(n).toLocaleString('en-US');
    // terminal: lines are strings or [text, cls]; long lines wrap; only the last lines that fit are shown
    function term(x, y, w, h, lines, title) {
      const cw = 6.95, max = Math.max(10, Math.floor((w - 20) / cw)), lh = 16.5, top = title ? 22 : 8;
      const rows = [];
      lines.forEach(l => {
        let [t, c] = Array.isArray(l) ? l : [l, null];
        if (!c) c = t.startsWith('$ ') ? 'p' : 'ki-tt';
        let first = true;
        do { rows.push([t.slice(0, max), c, first]); t = t.slice(max); first = false; } while (t.length);
      });
      const fit = Math.floor((h - top - 8) / lh), vis = rows.slice(-fit);
      let s = R(x, y, w, h, 'term', 9);
      if (title) s += `<circle cx="${x + 13}" cy="${y + 11}" r="3.5" fill="#ff5f57"/><circle cx="${x + 25}" cy="${y + 11}" r="3.5" fill="#febc2e"/><circle cx="${x + 37}" cy="${y + 11}" r="3.5" fill="#28c840"/>` + T(x + w / 2, y + 15, esc(title), 'ki-tc');
      vis.forEach(([t, c, first], i) => {
        const yy = y + top + 13 + i * lh;
        if (c === 'p') s += `<text class="ki-tt" x="${x + 10}" y="${yy}" xml:space="preserve">` + (first ? `<tspan class="ki-tg">$</tspan>${esc(t.slice(1))}` : esc(t)) + '</text>';
        else s += `<text class="${c}" x="${x + 10}" y="${yy}" xml:space="preserve">${esc(t)}</text>`;
      });
      return s;
    }
    // syntax-coloured code panel; a line may be [text, lang] to override the language
    const KW = new Set(('static const struct int void char long unsigned signed short return if else while for do break continue sizeof size_t ssize_t loff_t ' +
      'u8 u16 u32 u64 bool true false NULL __init __exit __user __rcu goto switch case default typedef enum union extern inline volatile _Atomic SEC').split(' '));
    function hlLine(line, lang) {
      if (lang === 'txt') return esc(line);
      let out = '', m;
      const re = lang === 'sh'
        ? /((?:^|\s)#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|(^\$ )|([\s\S])/g
        : /(\/\/.*$|\/\*.*?\*\/|^\s*#\s*\w+)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|([A-Za-z_]\w*)|([\s\S])/g;
      while ((m = re.exec(line))) {
        if (lang === 'sh') {
          if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="k">$ </span>`;
          else out += esc(m[4]);
        } else {
          if (m[1]) out += /^\s*#/.test(m[1]) ? `<span class="k">${esc(m[1])}</span>` : `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="n">${m[3]}</span>`;
          else if (m[4]) out += KW.has(m[4]) ? `<span class="k">${m[4]}</span>` : m[4];
          else out += esc(m[5]);
        }
      }
      return out;
    }
    const code = (title, lines, hl = [], lang = 'c') => ({ title, lines: lines.map(l => Array.isArray(l) ? hlLine(l[0], l[1]) : hlLine(l, lang)), hl });
    const over = (api, html) => api.overlay(html, 'bottom');
    const every = (api, fn, ms) => { const h = setInterval(fn, ms); api.onLeave(() => clearInterval(h)); return h; };
    const anim = (api, fn) => { let id, on = true; const f = t => { if (!on) return; if (fn(performance.now()) !== false) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); api.onLeave(() => { on = false; cancelAnimationFrame(id); }); };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    return { SVG, R, T, L, P, esc, fmt, term, code, hlLine, over, every, anim, onId, ease };
  })();
})();
(() => {
  const { SVG, R, T, L, P, esc, fmt, term, code, over, every, anim, onId, ease } = window.OSKI;
  const W = 690, H = 480;

  // ---------- step 1: the pipeline ----------
  const C_SRC = ['#include "vmlinux.h"', '#include <bpf/bpf_helpers.h>', '', 'struct {', '    __uint(type, BPF_MAP_TYPE_ARRAY);', '    __uint(max_entries, 1);', '    __type(key, u32);', '    __type(value, u64);', '} counter SEC(".maps");', '',
    'SEC("tp/syscalls/sys_enter_openat")', 'int count_open(void *ctx)', '{', '    u32 key = 0;', '    u64 *val = bpf_map_lookup_elem(&counter,', '                                   &key);', '    if (val)', '        __sync_fetch_and_add(val, 1);', '    return 0;', '}', 'char LICENSE[] SEC("license") = "GPL";'];
  const STAGES = [
    { k: 'src', n: 'C source', d: 'count.bpf.c', x: 30, y: 40 },
    { k: 'clang', n: 'clang', d: '-target bpf', x: 255, y: 40 },
    { k: 'byte', n: 'BPF bytecode', d: '12 × 8-byte insns', x: 480, y: 40 },
    { k: 'ver', n: 'verifier', d: 'proves it safe', x: 480, y: 170 },
    { k: 'jit', n: 'JIT', d: 'BPF → x86-64', x: 255, y: 170 },
    { k: 'hook', n: 'attach', d: 'sys_enter_openat', x: 30, y: 170 },
    { k: 'map', n: 'BPF map', d: 'shared memory', x: 30, y: 300 },
  ];
  const ART = mapv => ({
    src: ['C source (libbpf style)', C_SRC, [10, 11, 14, 16, 17], 'c'],
    clang: ['Compile for the BPF target', ['$ clang -O2 -g -target bpf \\', '      -c count.bpf.c -o count.bpf.o', '$ file count.bpf.o', 'count.bpf.o: ELF 64-bit LSB relocatable,', '  eBPF, version 1 (SYSV), with debug_info', '', '# then load it, e.g. with a libbpf', '# skeleton or: bpftool prog load'], [0, 1], 'sh'],
    byte: ['$ llvm-objdump -d count.bpf.o', ['0: b7 01 00 00 00 00 00 00  r1 = 0', '1: 63 1a fc ff 00 00 00 00  *(u32 *)(r10 - 4) = r1', '2: bf a2 00 00 00 00 00 00  r2 = r10', '3: 07 02 00 00 fc ff ff ff  r2 += -4', '4: 18 01 00 00 00 00 00 00  r1 = 0 ll', '6: 85 00 00 00 01 00 00 00  call 1', '7: 15 00 02 00 00 00 00 00  if r0 == 0 goto +2', '8: b7 01 00 00 01 00 00 00  r1 = 1', '9: db 10 00 00 00 00 00 00  lock *(u64 *)(r0 + 0) += r1', '10: b7 00 00 00 00 00 00 00 r0 = 0', '11: 95 00 00 00 00 00 00 00 exit', '', '// 11 registers, a 512-byte stack, r10 = frame', '// "r1 = 0 ll" is patched to the map at load', '// "call 1" = helper #1, bpf_map_lookup_elem'], [], 'txt'],
    ver: ['Verifier log (bpftool -d prog load)', ['0: R1=ctx() R10=fp0', '0: (b7) r1 = 0            ; R1_w=0', '1: (63) *(u32 *)(r10 -4) = r1', '4: (18) r1 = map_ptr      ; R1_w=map_ptr', '6: (85) call bpf_map_lookup_elem#1', '   ; R0=map_value_or_null', '7: (15) if r0 == 0x0 goto pc+2', '8: R0=map_value            ; null ruled out', '9: (db) lock *(u64 *)(r0 +0) += r1', '10: (b7) r0 = 0', '11: (95) exit', 'processed 13 insns (limit 1000000)', '  max_states_per_insn 0 total_states 1'], [6, 7, 11], 'txt'],
    jit: ['JIT: BPF registers are x86-64 registers', ['// arch/x86/net/bpf_jit_comp.c mapping', '// r0→rax  r1→rdi  r2→rsi  r3→rdx', '// r4→rcx  r5→r8   r6→rbx  r7→r13', '// r8→r14  r9→r15  r10→rbp (frame)', '', 'r1 = 0                 xor  edi, edi', '*(u32 *)(r10 -4) = r1  mov  [rbp-4], edi', 'r2 = r10               mov  rsi, rbp', 'r2 += -4               add  rsi, -4', 'exit                   leave ; ret', '', '$ sysctl net.core.bpf_jit_enable', 'net.core.bpf_jit_enable = 1'], [5, 6, 7, 8], 'txt'],
    hook: ['Attached', ['$ sudo bpftool prog show', '42: tracepoint  name count_open  gpl', '      loaded_at 2026-12-05T10:12:01', '      xlated 96B  jited 62B  map_ids 7', '', '# runs on every openat() by any process,', '# in the context of that process, in', '# a few tens of nanoseconds'], [1], 'sh'],
    map: ['Read the map from user space', ['$ sudo bpftool map dump name counter', `key: 00 00 00 00  value: ${(mapv >>> 0 & 255).toString(16).padStart(2, '0')} ${(mapv >>> 8 & 255).toString(16).padStart(2, '0')} ${(mapv >>> 16 & 255).toString(16).padStart(2, '0')} 00 00 00 00 00`, `Found 1 element    (= ${fmt(mapv)} opens)`, '', '// from C: bpf_map_lookup_elem(map_fd,', '//            &key, &value);  the bpf()', '// syscall reads the same memory'], [1, 2], 'sh'],
  });

  // ---------- step 2: a tiny verifier (path exploration over register types) ----------
  // ops: mov d imm | movr d s | addi d imm | addr d s | stx base off s size | ldmap d | lookup | jeq r imm t | jge r imm t
  //      ldx d s off size | xadd s off src | ldctx d off | ja t | exit
  const PROGS = {
    ok: { n: 'count opens', vs: 8, c: ['u32 key = 0;', 'u64 *val = bpf_map_lookup_elem(&counter,', '                               &key);', 'if (val)', '    __sync_fetch_and_add(val, 1);', 'return 0;'],
      p: [['0', 'r1 = 0', ['mov', 1, 0]], ['1', '*(u32 *)(r10 - 4) = r1', ['stx', 10, -4, 1, 4]], ['2', 'r2 = r10', ['movr', 2, 10]], ['3', 'r2 += -4', ['addi', 2, -4]], ['4', 'r1 = map[counter] ll', ['ldmap', 1]], ['6', 'call bpf_map_lookup_elem', ['lookup']],
        ['7', 'if r0 == 0 goto +2', ['jeq', 0, 0, 10]], ['8', 'r1 = 1', ['mov', 1, 1]], ['9', 'lock *(u64 *)(r0 + 0) += r1', ['xadd', 0, 0, 1]], ['10', 'r0 = 0', ['mov', 0, 0]], ['11', 'exit', ['exit']]] },
    nonull: { n: 'no NULL check', vs: 8, c: ['u32 key = 0;', 'u64 *val = bpf_map_lookup_elem(&counter,', '                               &key);', '// forgot: if (val)', '__sync_fetch_and_add(val, 1);', 'return 0;'],
      p: [['0', 'r1 = 0', ['mov', 1, 0]], ['1', '*(u32 *)(r10 - 4) = r1', ['stx', 10, -4, 1, 4]], ['2', 'r2 = r10', ['movr', 2, 10]], ['3', 'r2 += -4', ['addi', 2, -4]], ['4', 'r1 = map[counter] ll', ['ldmap', 1]], ['6', 'call bpf_map_lookup_elem', ['lookup']],
        ['7', 'r1 = 1', ['mov', 1, 1]], ['8', 'lock *(u64 *)(r0 + 0) += r1', ['xadd', 0, 0, 1]], ['9', 'r0 = 0', ['mov', 0, 0]], ['10', 'exit', ['exit']]] },
    oob: { n: 'out of bounds', vs: 64, c: ['struct stats { u64 v[8]; };  // 64 bytes', 'u32 key = 0;', 'struct stats *s = bpf_map_lookup_elem(', '                     &stats, &key);', 'if (!s) return 0;', 'return s->v[8];  // off by one: 0..7', ''],
      p: [['0', 'r1 = 0', ['mov', 1, 0]], ['1', '*(u32 *)(r10 - 4) = r1', ['stx', 10, -4, 1, 4]], ['2', 'r2 = r10', ['movr', 2, 10]], ['3', 'r2 += -4', ['addi', 2, -4]], ['4', 'r1 = map[stats] ll', ['ldmap', 1]], ['6', 'call bpf_map_lookup_elem', ['lookup']],
        ['7', 'if r0 == 0 goto +1', ['jeq', 0, 0, 9]], ['8', 'r0 = *(u64 *)(r0 + 64)', ['ldx', 0, 0, 64, 8]], ['9', 'exit', ['exit']]] },
    loop: { n: 'endless loop', vs: 8, c: ['u64 n = ctx->args[2];', 'while (n) {', '    // forgot: n--;', '}', 'return 0;'],
      p: [['0', 'r6 = *(u64 *)(r1 + 32)', ['ldctx', 6, 32]], ['1', 'if r6 == 0 goto +1', ['jeq', 6, 0, 3]], ['2', 'goto -2', ['ja', 1]], ['3', 'r0 = 0', ['mov', 0, 0]], ['4', 'exit', ['exit']]] },
    bounded: { n: 'bounded loop', vs: 8, c: ['u64 sum = 0;', '// bounded loops are allowed', '// since Linux 5.3', 'for (int i = 0; i < 4; i++)', '    sum += i;', 'return sum;'],
      p: [['0', 'r0 = 0', ['mov', 0, 0]], ['1', 'r1 = 0', ['mov', 1, 0]], ['2', 'if r1 >= 4 goto +3', ['jge', 1, 4, 6]], ['3', 'r0 += r1', ['addr', 0, 1]], ['4', 'r1 += 1', ['addi', 1, 1]], ['5', 'goto -4', ['ja', 2]], ['6', 'exit', ['exit']]] },
  };
  const rs = r => !r ? '—' : r.t === 'scalar' ? (r.v == null ? 'scalar(?)' : `scalar(${r.v})`) : r.t === 'fp' ? (r.off ? `fp${r.off}` : 'fp0') : r.t === 'mv' ? `map_value${r.off ? '+' + r.off : ''}` : r.t === 'mvn' ? 'map_value_or_null' : r.t;
  function verify(prog) {
    const P = prog.p, idx = {}; P.forEach((x, i) => idx[+x[0]] = i);
    const init = { regs: Array(11).fill(null), stk: {} }; init.regs[1] = { t: 'ctx' }; init.regs[10] = { t: 'fp', off: 0 };
    const key = s => s.regs.map(rs).join('|');
    const trace = [], work = [{ pc: 0, s: init, path: new Set(), note: 'start: R1=ctx, R10=frame pointer' }];
    let processed = 0;
    const clone = s => ({ regs: s.regs.map(r => r && { ...r }), stk: { ...s.stk } });
    const fail = (pc, s, msg) => { trace.push({ pc, regs: s.regs.map(rs), err: msg }); return { ok: false, msg, trace, processed }; };
    while (work.length) {
      let { pc, s, path, note } = work.pop();
      if (note) trace.push({ pc, regs: s.regs.map(rs), note, branch: true });
      for (;;) {
        const i = idx[pc]; if (i == null) return fail(pc, s, `invalid jump to insn ${pc}`);
        const k = pc + ':' + key(s);
        if (path.has(k)) return fail(pc, s, `infinite loop detected at insn ${pc}`);
        path = new Set(path); path.add(k);
        if (++processed > 400) return fail(pc, s, 'BPF program is too large. Processed 1000001 insn');
        const op = P[i][2], R = s.regs, need = r => { if (!R[r]) throw `R${r} !read_ok`; };
        let next = i + 1 < P.length ? +P[i + 1][0] : null, nt = '';
        try {
          switch (op[0]) {
            case 'mov': R[op[1]] = { t: 'scalar', v: op[2] }; break;
            case 'movr': need(op[2]); R[op[1]] = { ...R[op[2]] }; break;
            case 'addi': need(op[1]); { const r = R[op[1]]; if (r.t === 'scalar') { if (r.v != null) r.v += op[2]; } else if (r.t === 'fp' || r.t === 'mv') r.off += op[2]; else throw `R${op[1]} pointer arithmetic on ${rs(r)} prohibited`; } break;
            case 'addr': need(op[1]); need(op[2]); { const a = R[op[1]], b = R[op[2]]; if (a.t !== 'scalar' || b.t !== 'scalar') throw 'pointer arithmetic prohibited'; a.v = a.v == null || b.v == null ? null : a.v + b.v; } break;
            case 'stx': need(op[1]); need(op[3]); if (R[op[1]].t !== 'fp') throw `R${op[1]} invalid mem access '${rs(R[op[1]])}'`; for (let b = 0; b < op[4]; b++) s.stk[R[op[1]].off + op[2] + b] = 1; break;
            case 'ldmap': R[op[1]] = { t: 'map_ptr' }; break;
            case 'ldctx': if (!R[1] || R[1].t !== 'ctx') throw 'R1 is not ctx'; R[op[1]] = { t: 'scalar', v: null }; nt = 'reads a field of ctx: value unknown'; break;
            case 'lookup':
              if (!R[1] || R[1].t !== 'map_ptr') throw 'R1 type=' + rs(R[1]) + ' expected=map_ptr';
              if (!R[2] || R[2].t !== 'fp') throw 'R2 type=' + rs(R[2]) + ' expected=fp';
              for (let b = 0; b < 4; b++) if (!s.stk[R[2].off + b]) throw `invalid indirect read from stack R2 off ${R[2].off}+${b} size 4`;
              R[0] = { t: 'mvn', off: 0 }; for (let r = 1; r <= 5; r++) R[r] = null; nt = 'R0 may be NULL. R1–R5 are now unreadable'; break;
            case 'jeq': case 'jge': {
              need(op[1]); const r = R[op[1]], tgt = op[3];
              if (r.t === 'mvn' && op[0] === 'jeq' && op[2] === 0) {
                const sb = clone(s); sb.regs[op[1]] = { t: 'scalar', v: 0 };
                work.push({ pc: tgt, s: sb, path, note: `other branch: R${op[1]} == 0 (NULL)` });
                R[op[1]] = { t: 'mv', off: 0 }; nt = `fall-through: R${op[1]} is non-NULL here`;
              } else if (r.t === 'scalar' && r.v != null) {
                const taken = op[0] === 'jeq' ? r.v === op[2] : r.v >= op[2];
                if (taken) next = tgt; nt = taken ? `known value ${r.v}: jump taken` : `known value ${r.v}: falls through`;
              } else if (r.t === 'scalar') {
                const sb = clone(s); if (op[0] === 'jeq') sb.regs[op[1]] = { t: 'scalar', v: op[2] };
                work.push({ pc: tgt, s: sb, path, note: `other branch (value unknown): explore it too` }); nt = 'unknown value: both paths must be safe';
              } else throw `R${op[1]} pointer comparison prohibited`;
              break;
            }
            case 'ldx': case 'xadd': {
              const pr = op[0] === 'ldx' ? op[2] : op[1], off = op[0] === 'ldx' ? op[3] : op[2], size = op[0] === 'ldx' ? op[4] : 8;
              need(pr); const r = R[pr];
              if (r.t === 'mvn') throw `R${pr} invalid mem access 'map_value_or_null'`;
              if (r.t === 'scalar') throw `R${pr} invalid mem access 'scalar'`;
              if (r.t === 'mv') { const o = r.off + off; if (o < 0 || o + size > prog.vs) throw `invalid access to map value, value_size=${prog.vs} off=${o} size=${size}`; }
              if (op[0] === 'ldx') R[op[1]] = { t: 'scalar', v: null }; else need(op[3]);
              nt = r.t === 'mv' ? `in bounds: ${r.off + off}+${size} ≤ ${prog.vs}` : ''; break;
            }
            case 'ja': next = op[1]; break;
            case 'exit': need(0); trace.push({ pc, regs: R.map(rs), note: 'exit: R0 is set, this path is safe' }); next = null; break;
          }
        } catch (e) { return fail(pc, s, e); }
        if (next == null) break;
        if (!nt) nt = { mov: `R${op[1]} = ${op[2]}: a known number`, movr: `R${op[1]} copies R${op[2]} (${rs(R[op[1]])})`, addi: `R${op[1]} is now ${rs(R[op[1]])}`, addr: `R${op[1]} is now ${rs(R[op[1]])}`, stx: `stack bytes written: they count as initialized`, ldmap: 'R1 = pointer to the map (patched at load time)', ja: `jump back to insn ${op[1]}: is this a state we've seen?` }[op[0]] || '';
        if (op[0] !== 'exit') trace.push({ pc, regs: R.map(rs), note: nt });
        pc = next;
      }
    }
    trace.push({ pc: -1, regs: trace[trace.length - 1].regs, ok: true });
    return { ok: true, msg: `processed ${processed} insns (limit 1000000)`, trace, processed };
  }

  // ---------- step 3: hooks ----------
  const HOOKS = [
    { k: 'uprobe', x: 150, y: 100, n: 'uprobe', sec: 'SEC("uprobe//bin/bash:readline")', bt: 'uprobe:/bin/bash:readline', use: 'any function in a user program or library', lane: 'f' },
    { k: 'tp', x: 150, y: 160, n: 'tracepoint', sec: 'SEC("tp/syscalls/sys_enter_openat")', bt: 'tracepoint:syscalls:sys_enter_openat', use: 'stable, named kernel events', lane: 'f' },
    { k: 'kprobe', x: 150, y: 232, n: 'kprobe', sec: 'SEC("kprobe/do_sys_openat2")', bt: 'kprobe:do_sys_openat2', use: 'almost any kernel function (unstable names)', lane: 'f' },
    { k: 'lsm', x: 150, y: 304, n: 'LSM', sec: 'SEC("lsm/file_open")', bt: '(libbpf only)', use: 'security checks: return -EPERM to deny', lane: 'f' },
    { k: 'perf', x: 345, y: 160, n: 'perf_event', sec: 'SEC("perf_event")', bt: 'profile:hz:99', use: 'sample stacks on a timer: profilers', lane: 'c' },
    { k: 'cgroup', x: 540, y: 160, n: 'cgroup_skb', sec: 'SEC("cgroup_skb/ingress")', bt: '—', use: 'per-container packet filtering/accounting', lane: 'n' },
    { k: 'tc', x: 540, y: 270, n: 'tc', sec: 'SEC("tc")', bt: '—', use: 'rewrite/redirect packets with an sk_buff', lane: 'n' },
    { k: 'xdp', x: 540, y: 370, n: 'XDP', sec: 'SEC("xdp")', bt: '—', use: 'raw frames in the driver, before sk_buff', lane: 'n' },
  ];
  const LANES = { f: [[150, 78], [150, 392]], c: [[345, 264], [345, 78]], n: [[540, 410], [540, 78]] };

  // ---------- step 4: bpftrace histogram ----------
  const PROCS = [['firefox', 9], ['code', 6], ['systemd-journal', 3], ['bash', 1.2], ['sshd', 0.8], ['cron', 0.3]];

  // ---------- step 5: XDP ----------
  const COST = { drv: 20, xdp: 30, skb: 150, nf: 100, stack: 400 };
  function xdpModel(mode, atk) {
    const legit = 0.5, a = atk; // Mpps
    const legitCost = COST.drv + (mode === 'xdp' ? COST.xdp : 0) + COST.skb + (mode === 'ipt' ? COST.nf : 0) + COST.stack;
    const atkCost = mode === 'xdp' ? COST.drv + COST.xdp : mode === 'ipt' ? COST.drv + COST.skb + COST.nf : COST.drv + COST.skb + 250;
    const load = (legit * legitCost + a * atkCost) / 1000; // fraction of one core
    const ok = Math.min(1, 1 / Math.max(load, 1e-9));
    return { load, legitOut: legit * ok, atkCost, legitCost };
  }

  const USERS = [
    { k: 'cilium', n: 'Cilium', h: ['tc', 'xdp', 'cgroup'], d: 'Kubernetes networking and policy. Replaces kube-proxy\'s iptables rules with BPF maps and programs on tc/XDP and socket hooks.' },
    { k: 'falco', n: 'Falco', h: ['tp'], d: 'Runtime security: watches system calls from every container through tracepoints and raises alerts (a shell in a container, a write to /etc).' },
    { k: 'katran', n: 'Katran (Meta)', h: ['xdp'], d: 'Layer-4 load balancer that forwards packets in XDP, before the kernel builds an sk_buff.' },
    { k: 'cf', n: 'Cloudflare DDoS', h: ['xdp'], d: 'Drops attack traffic in XDP; filter rules are updated by writing to BPF maps, with no reload.' },
    { k: 'bcc', n: 'bpftrace / bcc', h: ['kprobe', 'tp', 'uprobe'], d: 'Ad-hoc tracing tools: opensnoop, execsnoop, biolatency… summaries are built in maps inside the kernel.' },
    { k: 'prof', n: 'Profilers', h: ['perf'], d: 'Continuous profilers (Parca, Pyroscope and others) sample stacks at ~100 Hz with perf_event programs on every host.' },
    { k: 'systemd', n: 'systemd', h: ['cgroup'], d: 'IPAddressDeny= / IPAddressAllow= in a unit file become cgroup BPF filters on that service.' },
    { k: 'lsmu', n: 'BPF LSM users', h: ['lsm'], d: 'Security policies written as BPF programs on LSM hooks (KRSI): deny an open, an exec or a mount at run time.' },
  ];

  Course.register({
    id: 'ebpf',
    state: () => ({
      pl: { at: -1, sel: 'src', mapv: 0, run: false },
      vp: 'ok', vi: 0,
      hk: 'tp', hc: {},
      bt: { map: {}, ev: 0, on: true, out: false, burst: 0 },
      xm: 'none', atk: 6, xs: { legit: 0, atkIn: 0, drop: 0 },
      us: 'cilium',
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'Run your code inside the kernel, safely', tag: 'Concept',
        body: `<p>A <a class="ki-a" href="#/modules">module</a> can do anything, including crash the machine. <b>eBPF</b> lets you load small programs into a running kernel <i>safely</i>: they're compiled to a simple <b>bytecode</b>, checked by the <b>verifier</b>, turned into machine code by a <b>JIT</b>, and attached to a <b>hook</b>. They share results through <b>maps</b>.</p>
               <p>Press Load, or click any stage.</p>`,
        note: ['Name', '"BPF" was the 1992 Berkeley Packet Filter behind <code>tcpdump</code>. Linux 3.18 (2014) added the extended version, eBPF, with 64-bit registers and maps. Today people just say BPF.'],
        scene(api) {
          const st = api.st, pl = st.pl; let t0 = 0;
          const draw = now => {
            const f = pl.run ? Math.min(1, (now - t0) / 700) : 1;
            let s = '';
            // connectors
            const C = (a, b) => { const A = STAGES[a], B = STAGES[b]; const on = pl.at >= b; return { A, B, on }; };
            [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]].forEach(([a, b]) => {
              const A = STAGES[a], B = STAGES[b], on = pl.at >= b, ax = A.x + 90, ay = A.y + 45, bx = B.x + 90, by = B.y + 45;
              let d;
              if (A.y === B.y) d = A.x < B.x ? `M${A.x + 180} ${ay} L${B.x} ${by}` : `M${A.x} ${ay} L${B.x + 180} ${by}`;
              else d = `M${ax} ${A.y + 90} L${bx} ${B.y}`;
              s += P(d, on ? 'acc' : '', `marker-end="url(#${on ? 'ki-ara' : 'ki-ar'})"`);
            });
            STAGES.forEach((g, i) => {
              const cur = pl.sel === g.k, done = pl.at >= i, w = g.k === 'map' ? 180 : 180;
              s += `<g data-id="${g.k}">` + R(g.x, g.y, w, 90, cur ? 'hot' : done ? 'acc' : '', 12) + T(g.x + 90, g.y + 38, g.n, 'ki-b') + T(g.x + 90, g.y + 60, g.d, 'ki-s') + `</g>`;
              if (g.k === 'ver' && done) s += `<circle cx="${g.x + 162}" cy="${g.y + 18}" r="10" style="fill:var(--accent)"/>` + T(g.x + 162, g.y + 22, '✓', 'ki-w');
            });
            // user-space side for the map
            s += R(255, 300, 180, 90, 'dark', 12) + T(345, 328, 'user space', 'ki-wb') + T(345, 350, 'value = ' + fmt(pl.mapv), 'ki-w') + T(345, 372, 'bpftool map dump', 'ki-w', 'middle', 'style="font-size:10px;opacity:.75"');
            s += L(210, 345, 255, 345, pl.at >= 6 ? 'live' : '', 'marker-end="url(#ki-ar)"');
            s += R(470, 300, 200, 90, 'alt', 12) + T(570, 330, 'every openat()', 'ki-t') + T(570, 350, 'by any process', 'ki-s') + T(570, 372, pl.at >= 6 ? 'runs count_open()' : 'not attached yet', pl.at >= 6 ? 'ki-m' : 'ki-s');
            if (pl.at >= 6 && Math.floor(now / 250) % 2) s += R(26, 166, 188, 98, 'ghost', 14, 'style="stroke:var(--on);stroke-width:3;stroke-dasharray:none"');
            // travelling token
            if (pl.run && pl.at >= 0) {
              const A = STAGES[Math.max(0, pl.at - 1)], B = STAGES[pl.at], e = ease(f);
              s += `<circle cx="${A.x + 90 + (B.x - A.x) * e}" cy="${A.y + 45 + (B.y - A.y) * e}" r="11" style="fill:var(--on);stroke:var(--panel);stroke-width:3"/>`;
            }
            s += T(345, 430, pl.at >= 6 ? 'Loaded and attached. The counter grows as programs open files.' : 'Not loaded yet.', 'ki-t');
            api.svg(SVG(W, 450, s));
          };
          anim(api, now => draw(now));
          let tm = null, ct = null;
          const load = () => {
            clearInterval(tm); pl.at = 0; pl.sel = 'src'; pl.run = true; t0 = performance.now(); api.refresh();
            tm = setInterval(() => {
              if (pl.at >= STAGES.length - 1) { clearInterval(tm); pl.run = false; api.toast('Verified, JIT-compiled and attached: <b>no reboot, no module</b>'); return; }
              pl.at++; pl.sel = STAGES[pl.at].k; t0 = performance.now(); api.refresh();
            }, 900);
          };
          ct = setInterval(() => { if (pl.at >= 6) { pl.mapv += 3 + (Math.random() * 25 | 0); if (pl.sel === 'map') api.refresh(); } }, 500);
          api.onLeave(() => { clearInterval(tm); clearInterval(ct); pl.run = false; });
          onId(api, k => { pl.sel = k; api.refresh(); });
          over(api, `<button class="sbtn pri" data-a="l">▶ Load</button><button class="sbtn" data-a="u">Unload</button>`).addEventListener('click', e => {
            const a = e.target.closest('button')?.dataset.a; if (a === 'l') load(); if (a === 'u') { clearInterval(tm); pl.at = -1; pl.run = false; pl.mapv = 0; pl.sel = 'src'; api.refresh(); }
          });
        },
        code: st => { const a = ART(st.pl.mapv)[st.pl.sel]; return code(a[0], a[1], a[2], a[3]); },
        panel: st => ({ title: 'Pipeline', rows: STAGES.map((g, i) => ({ k: g.n, v: st.pl.at >= i ? '✓' : '…', hl: st.pl.sel === g.k })), foot: 'Click a stage to see what it produces. Loading needs <code>CAP_BPF</code> (or root).' }),
      },
      // 2 ─────────────────────────────
      {
        title: 'The verifier says no', tag: 'Play',
        body: `<p>Before a program runs, the <b>verifier</b> walks every possible path, tracking what each register holds: a number, a stack pointer, a map value that <i>might be NULL</i>. Any path that could read bad memory, run forever or skip a NULL check, and the load is <b>rejected</b>.</p>
               <p>Pick a program and step through the check.</p>`,
        note: ['History', 'Before Linux 5.3 the verifier rejected every backward jump ("back-edge"), so all loops had to be unrolled. Today bounded loops are fine; the limit is 1 million processed instructions.'],
        scene(api) {
          const st = api.st; let auto = null;
          const draw = () => {
            const prog = PROGS[st.vp], res = verify(prog), tr = res.trace, ev = tr[Math.min(st.vi, tr.length - 1)], done = st.vi >= tr.length - 1;
            const seen = new Set(tr.slice(0, st.vi + 1).map(e => e.pc));
            let s = '';
            Object.entries(PROGS).forEach(([k, p], i) => s += `<g data-id="${k}">` + R(16 + i * 132, 6, 124, 32, st.vp === k ? 'full' : '', 16) + T(78 + i * 132, 27, p.n, st.vp === k ? 'ki-wb' : 'ki-b', 'middle', 'style="font-size:12.5px"') + '</g>');
            s += T(24, 58, 'BPF instructions', 'ki-s', 'start') + T(430, 58, 'registers (what the verifier knows)', 'ki-s', 'start');
            prog.p.forEach(([n, txt], i) => {
              const y = 66 + i * 30, pc = +n, cur = ev.pc === pc, bad = cur && ev.err;
              s += R(16, y, 390, 26, bad ? 'bad' : cur ? 'hot' : seen.has(pc) ? 'acc' : 'alt', 6) + T(30, y + 18, n.padStart(2, ' ') + ':', bad ? 'ki-w' : 'ki-s', 'start', 'xml:space="preserve"') + T(62, y + 18, esc(txt), bad ? 'ki-w' : 'ki-m', 'start');
            });
            ev.regs.forEach((r, i) => {
              if (i > 6 && i < 10) return; const row = i === 10 ? 7 : i, y = 66 + row * 30;
              const hot = r.includes('or_null') ? 'badsoft' : r === '—' ? 'alt' : r.startsWith('map_value') ? 'acc' : '';
              s += R(422, y, 252, 26, hot, 6) + T(434, y + 18, 'r' + i, 'ki-m', 'start') + T(468, y + 18, esc(r), 'ki-s', 'start', r === '—' ? '' : 'style="fill:var(--ink)"');
            });
            s += T(548, 66 + 8 * 30 + 6, 'r7–r9 unused', 'ki-s');
            // explanation + verdict
            const by = 66 + 11 * 30 + 4;
            const msg = ev.err ? ev.err : ev.ok ? res.msg : ev.note || ' ';
            s += R(16, by, 658, 44, ev.err ? 'bad' : ev.ok ? 'full' : 'dark', 10) + T(30, by + 27, ev.err ? '✗ REJECTED: ' : ev.ok ? '✓ ACCEPTED: ' : `step ${st.vi + 1}/${tr.length}: `, 'ki-wb', 'start') + T(ev.err || ev.ok ? 152 : 140, by + 27, esc(msg), 'ki-w', 'start');
            s += T(345, by + 64, done ? (res.ok ? 'Every path ends in exit with R0 set and no unsafe access.' : 'bpf() returns -EACCES / -EINVAL. Nothing ever ran in the kernel.') : 'Branches on unknown values are explored one after the other.', 'ki-s');
            api.svg(SVG(W, by + 76, s));
            return { done, res };
          };
          const o = over(api, `<button class="sbtn" data-a="b">◀ Back</button><button class="sbtn pri" data-a="s">Step ▶</button><button class="sbtn" data-a="r">▶ Run all</button>`);
          onId(api, k => { clearInterval(auto); st.vp = k; st.vi = 0; draw(); api.refresh(); });
          o.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return; clearInterval(auto);
            if (b.dataset.a === 'b') st.vi = Math.max(0, st.vi - 1);
            if (b.dataset.a === 's') st.vi++;
            if (b.dataset.a === 'r') { st.vi = 0; auto = setInterval(() => { st.vi++; const { done, res } = draw(); api.refresh(); if (done) { clearInterval(auto); api.toast(res.ok ? 'Verifier: <b>accepted</b>' : 'Verifier: <b>rejected</b>, the kernel is untouched'); } }, 420); }
            const { res } = draw(); st.vi = Math.min(st.vi, res.trace.length - 1); api.refresh();
          });
          api.onLeave(() => clearInterval(auto));
          draw();
        },
        code: st => code(`${PROGS[st.vp].n} (C)`, PROGS[st.vp].c, []),
        panel: st => { const res = verify(PROGS[st.vp]); const done = st.vi >= res.trace.length - 1; return { title: 'Verifier', rows: [{ k: 'Program', v: PROGS[st.vp].n }, { k: 'Trace step', v: `${Math.min(st.vi + 1, res.trace.length)} / ${res.trace.length}` }, { k: 'Insns processed', v: res.processed }, { k: 'Verdict', v: done ? (res.ok ? 'accepted' : 'rejected') : '…', hl: done }],
          foot: 'The messages are the real ones the kernel prints into the verifier log.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Hooks: where programs attach', tag: 'Play',
        body: `<p>A BPF program does nothing until it's <b>attached</b>. Hooks sit all over the system: <b>kprobes</b> on almost any kernel function, stable <b>tracepoints</b>, <b>uprobes</b> in user programs, timers for profiling, and network hooks from the driver (<b>XDP</b>) up to sockets.</p>
               <p>Click a hook and watch what flows past it.</p>`,
        note: ['Stable or not', 'Tracepoints are a promise: their names and fields rarely change. Kprobes attach to whatever functions this exact kernel has, so a tool may break after an upgrade. BTF and CO-RE help programs adapt.'],
        scene(api) {
          const st = api.st, dots = []; let last = 0, spawn = 0;
          const flash = {};
          const draw = now => {
            const dt = Math.min(50, now - (last || now)); last = now; spawn += dt;
            if (spawn > 260) { spawn = 0; const r = Math.random(); dots.push({ lane: r < 0.45 ? 'f' : r < 0.85 ? 'n' : 'c', p: 0 }); }
            let s = T(150, 26, 'files & syscalls', 'ki-s') + T(345, 26, 'CPU / scheduler', 'ki-s') + T(540, 26, 'network (receive)', 'ki-s');
            s += R(10, 40, 670, 82, 'alt', 12) + T(22, 58, 'USER', 'ki-s', 'start') + T(22, 140, 'KERNEL', 'ki-s', 'start') + L(10, 130, 680, 130, 'dash thin', 'style="stroke:var(--ink3)"');
            s += R(90, 48, 120, 30, '', 8) + T(150, 68, 'bash', 'ki-m') + R(480, 48, 120, 30, '', 8) + T(540, 68, 'nginx', 'ki-m') + R(285, 48, 120, 30, '', 8) + T(345, 68, 'any task', 'ki-m');
            s += R(480, 410, 120, 40, 'dark', 8) + T(540, 435, 'NIC', 'ki-wb') + R(90, 392, 120, 40, 'dark', 8) + T(150, 417, 'disk / ext4', 'ki-w');
            s += R(285, 264, 120, 40, 'dark', 8) + T(345, 289, 'CPU timer', 'ki-w');
            Object.entries(LANES).forEach(([k, [[x1, y1], [x2, y2]]]) => s += L(x1, y1, x2, y2, 'thin', 'style="stroke-width:8;stroke:color-mix(in srgb,var(--ink3) 25%,transparent)"'));
            HOOKS.forEach(h => {
              const sel = st.hk === h.k, fl = flash[h.k] && now - flash[h.k] < 220;
              s += `<g data-id="${h.k}">` + R(h.x - 62, h.y - 15, 124, 30, sel ? (fl ? 'hot' : 'on') : 'ghost', 15) + T(h.x, h.y + 4, h.n, sel ? 'ki-b' : 'ki-t', 'middle', 'style="font-size:12px"') + '</g>';
              if (sel) s += T(h.x + (h.k === 'perf' ? 0 : h.lane === 'n' ? -70 : 70), h.y + (h.k === 'perf' ? -22 : 4), (st.hc[h.k] || 0) + ' runs', 'ki-m', h.k === 'perf' ? 'middle' : h.lane === 'n' ? 'end' : 'start');
            });
            for (let i = dots.length - 1; i >= 0; i--) {
              const d = dots[i], [[x1, y1], [x2, y2]] = LANES[d.lane], py = y1 + (y2 - y1) * d.p, oldy = y1 + (y2 - y1) * d.p;
              d.p += dt / (d.lane === 'c' ? 1300 : 2400);
              const ny = y1 + (y2 - y1) * d.p;
              HOOKS.forEach(h => { if (h.lane === d.lane && ((oldy - h.y) * (ny - h.y) <= 0) && oldy !== ny) { if (st.hk === h.k) { st.hc[h.k] = (st.hc[h.k] || 0) + 1; flash[h.k] = now; } } });
              if (d.p >= 1) { dots.splice(i, 1); continue; }
              const col = d.lane === 'n' ? 'var(--accent)' : d.lane === 'c' ? 'var(--ink3)' : 'var(--on)';
              s += `<circle cx="${x1}" cy="${ny}" r="5" style="fill:${col}"/>`;
            }
            if (st.hk === 'perf') s += T(345, 330, 'fires 99× per second on each CPU', 'ki-s');
            const h = HOOKS.find(x => x.k === st.hk);
            s += R(10, 460, 670, 0, '');
            s += T(345, 468, esc(h.use), 'ki-t');
            api.svg(SVG(W, 480, s));
          };
          anim(api, now => draw(now));
          every(api, () => api.refresh(), 700);
          onId(api, k => { st.hk = k; api.refresh(); });
        },
        code: st => { const i = HOOKS.findIndex(h => h.k === st.hk); return code('libbpf SEC()  /  # bpftrace probe', HOOKS.flatMap(h => [h.sec, '  # ' + h.bt]), [i * 2, i * 2 + 1]); },
        panel: st => { const h = HOOKS.find(x => x.k === st.hk); return { title: h.n, rows: [{ k: 'Runs so far', v: st.hc[h.k] || 0, hl: true }, { k: 'bpftrace', v: h.bt === '—' ? 'libbpf only' : h.bt.split(':')[0] }], foot: esc(h.use) + '. <code>bpftool prog list</code> shows every program attached on your machine right now.' }; },
      },
      // 4 ─────────────────────────────
      {
        title: 'Live: count opens per process', tag: 'Play',
        body: `<p>The classic one-liner: <code>bpftrace -e 'tracepoint:syscalls:sys_enter_openat { @[comm] = count(); }'</code>. Every <code>openat()</code> on the machine bumps a counter in a <b>map</b> keyed by process name. The counting happens <i>in the kernel</i>; user space only reads the totals.</p>`,
        note: ['Cheap', 'Nothing is copied to user space per event, which is why this is safe to run on a busy production server. Tools that print every event (like <code>opensnoop</code>) cost more.'],
        scene(api) {
          const st = api.st, bt = st.bt, dots = []; let last = 0;
          const pcols = PROCS.map((p, i) => 20 + i * 110);
          const draw = now => {
            const dt = Math.min(60, now - (last || now)); last = now;
            if (bt.on) {
              PROCS.forEach(([n, r], i) => { if (Math.random() < r * dt / 1000) dots.push({ i, n, y: 64 }); });
              if (bt.burst > 0) { const k = Math.min(bt.burst, Math.ceil(dt / 8)); bt.burst -= k; for (let j = 0; j < Math.min(k, 3); j++) dots.push({ i: 6, n: 'ls', y: 64, w: Math.ceil(k / 3) }); }
            }
            let s = '';
            PROCS.concat([['ls', 0]]).forEach(([n], i) => {
              if (i === 6 && !(bt.burst > 0) && !bt.map.ls) return;
              const x = i === 6 ? 590 : pcols[i]; const w = i === 6 ? 80 : 100;
              s += R(x, 18, w, 40, i === 6 ? (bt.burst > 0 ? 'hot' : '') : '', 8) + T(x + w / 2, 43, n.length > 12 ? n.slice(0, 11) + '…' : n, 'ki-m', 'middle', 'style="font-size:11px"');
            });
            s += R(10, 112, 670, 30, bt.on ? 'on' : 'ghost', 15) + T(345, 132, 'tracepoint:syscalls:sys_enter_openat  →  @[comm] = count()', 'ki-m');
            for (let i = dots.length - 1; i >= 0; i--) {
              const d = dots[i]; d.y += dt * 0.22;
              const x = d.i === 6 ? 630 : pcols[d.i] + 50;
              if (d.y >= 120) { dots.splice(i, 1); bt.map[d.n] = (bt.map[d.n] || 0) + (d.w || 1); bt.ev += d.w || 1; continue; }
              s += `<circle cx="${x}" cy="${d.y}" r="4.5" style="fill:var(--on)"/>`;
            }
            // map
            const ent = Object.entries(bt.map).sort((a, b) => b[1] - a[1]).slice(0, 7), mx = Math.max(10, ...ent.map(e => e[1]));
            if (!bt.out) {
              s += R(10, 160, 670, 300, 'alt', 12) + T(24, 182, 'BPF map @ (per-CPU hash: key = comm, value = count)', 'ki-s', 'start');
              ent.forEach(([k, v], i) => {
                const y = 198 + i * 36, w = 420 * v / mx;
                s += T(150, y + 19, k, 'ki-m', 'end') + R(160, y, 440, 26, '', 5) + R(160, y, Math.max(3, w), 26, k === 'ls' ? 'hot' : 'full', 5) + T(608, y + 18, fmt(v), 'ki-m', 'start');
              });
              if (!ent.length) s += T(345, 300, 'waiting for opens…', 'ki-s');
            } else {
              const lines = ['$ sudo bpftrace -e \'tracepoint:syscalls:sys_enter_openat { @[comm] = count(); }\'', 'Attaching 1 probe...', '^C', ''].concat(Object.entries(bt.map).sort((a, b) => a[1] - b[1]).map(([k, v]) => `@[${k}]: ${v}`));
              s += term(10, 160, 670, 300, lines, 'bpftrace');
            }
            api.svg(SVG(W, 470, s));
          };
          anim(api, now => draw(now));
          every(api, () => api.refresh(), 600);
          const o = over(api, `<button class="sbtn pri" data-a="p">${bt.on ? '❚❚ Pause' : '▶ Run'}</button><button class="sbtn" data-a="ls">Run ls -R /etc</button><button class="sbtn" data-a="c">Ctrl-C (print)</button><button class="sbtn" data-a="x">Clear map</button>`);
          o.addEventListener('click', e => {
            const b = e.target.closest('button'), a = b?.dataset.a; if (!a) return;
            if (a === 'p') { bt.on = !bt.on; b.textContent = bt.on ? '❚❚ Pause' : '▶ Run'; bt.out = false; }
            if (a === 'ls') { bt.burst += 600; bt.out = false; bt.on = true; o.querySelector('[data-a="p"]').textContent = '❚❚ Pause'; }
            if (a === 'c') { bt.out = !bt.out; bt.on = !bt.out; o.querySelector('[data-a="p"]').textContent = bt.on ? '❚❚ Pause' : '▶ Run'; }
            if (a === 'x') { bt.map = {}; bt.ev = 0; }
            api.refresh();
          });
        },
        code: st => code('What the one-liner becomes (roughly)', ['// a per-CPU hash map: comm -> count', 'struct {', '  __uint(type, BPF_MAP_TYPE_PERCPU_HASH);', '  __type(key, char[16]);', '  __type(value, u64);', '  __uint(max_entries, 4096);', '} counts SEC(".maps");', '',
          'SEC("tp/syscalls/sys_enter_openat")', 'int on_open(void *ctx)', '{', '  char comm[16]; u64 one = 1, *v;', '  bpf_get_current_comm(comm, 16);', '  v = bpf_map_lookup_elem(&counts, comm);', '  if (v)', '    (*v)++;     // per-CPU: no atomics', '  else', '    bpf_map_update_elem(&counts, comm,', '                        &one, BPF_NOEXIST);', '  return 0;', '}'], [12, 13, 15]),
        panel: st => ({ title: '@[comm] = count()', rows: [{ k: 'Events counted', v: fmt(st.bt.ev), hl: true }, { k: 'Map entries', v: Object.keys(st.bt.map).length }, { k: 'Copies to user per event', v: '0' }, { k: 'Biggest opener', v: (Object.entries(st.bt.map).sort((a, b) => b[1] - a[1])[0] || ['—'])[0] }],
          foot: 'On Ctrl-C bpftrace reads the map once and prints it, sorted by value.' }),
      },
      // 5 ─────────────────────────────
      {
        title: 'XDP: drop packets before the stack', tag: 'Play',
        body: `<p><b>XDP</b> (eXpress Data Path) runs a BPF program in the network driver, on the raw frame, <i>before</i> the kernel allocates an <code>sk_buff</code>. Returning <code>XDP_DROP</code> costs a few tens of nanoseconds. A firewall rule in iptables only sees the packet after that allocation and more.</p>
               <p>Turn up a flood and compare where you drop it.</p>`,
        note: ['Real scale', 'The 2018 XDP paper measured about 24 million dropped packets per second on a single core. That\'s why DDoS protection and load balancers moved to XDP.'],
        scene(api) {
          const st = api.st, pk = []; let last = 0, acc = 0;
          const X = { wire: 20, nic: 70, xdp: 160, skb: 260, nf: 360, stack: 460, app: 590 };
          const draw = now => {
            const dt = Math.min(60, now - (last || now)); last = now; acc += dt;
            const m = xdpModel(st.xm, st.atk);
            const ratePx = 1 + st.atk * 1.2;
            while (acc > 120) { acc -= 120; pk.push({ x: 20, atk: false, y: 142 + Math.random() * 18 }); for (let i = 0; i < Math.round(ratePx * 0.6); i++) pk.push({ x: 20 - Math.random() * 60, atk: true, y: 142 + Math.random() * 18 }); }
            let s = '';
            const stage = (k, n, sub, on) => R(X[k] - 40, 40, 90, 76, on, 10) + T(X[k] + 5, 72, n, on === 'dark' || on === 'hot' ? 'ki-wb' : 'ki-b', 'middle', 'style="font-size:12.5px"') + T(X[k] + 5, 92, sub, on === 'dark' ? 'ki-w' : 'ki-s', 'middle', 'style="font-size:10.5px"') + L(X[k] + 5, 116, X[k] + 5, 134, 'thin');
            s += R(14, 134, 650, 34, 'alt', 17);
            s += stage('nic', 'NIC', 'ring', 'dark');
            s += stage('xdp', 'XDP', st.xm === 'xdp' ? 'DROP flood' : 'no program', st.xm === 'xdp' ? 'hot' : 'ghost');
            s += stage('skb', 'sk_buff', 'alloc + GRO', '');
            s += stage('nf', 'netfilter', st.xm === 'ipt' ? 'iptables DROP' : 'no rule', st.xm === 'ipt' ? 'on' : 'ghost');
            s += stage('stack', 'IP / UDP', 'socket lookup', '');
            s += R(X.app - 40, 40, 90, 76, 'acc', 10) + T(X.app + 5, 72, 'app', 'ki-b') + T(X.app + 5, 92, 'port 443', 'ki-s');
            s += T(X.nic + 50, 28, 'driver', 'ki-s') + T(X.skb + 100, 28, 'kernel network stack', 'ki-s');
            const over = m.load > 1, dropAt = st.xm === 'xdp' ? X.xdp : st.xm === 'ipt' ? X.nf : X.stack;
            for (let i = pk.length - 1; i >= 0; i--) {
              const p = pk[i];
              if (p.fall) { p.y += dt * 0.2; p.x += dt * 0.01; if (p.y > 215) { pk.splice(i, 1); continue; } }
              else {
                p.x += dt * 0.28;
                if (!p.chk && p.x > X.nic) { p.chk = true; if (over && Math.random() > 1 / m.load) { p.fall = true; p.ring = true; } }
                if (p.atk && p.x >= dropAt + 5) { p.fall = true; }
                if (!p.atk && p.x >= X.app) { pk.splice(i, 1); continue; }
              }
              if (p.x > 15) s += R(p.x - 4, p.y - 4, 8, 8, p.atk ? 'bad' : 'full', 2, p.ring ? 'style="opacity:.5"' : '');
            }
            s += T(345, 236, st.xm === 'xdp' ? 'flood dies in the driver: no sk_buff, no netfilter' : st.xm === 'ipt' ? 'flood still pays for sk_buff + netfilter before dying' : 'flood climbs the whole stack to a closed port', 'ki-t');
            if (over) s += T(X.nic + 5, 196, 'ring full: drops', 'ki-s', 'start', 'style="fill:var(--bad)"');
            // CPU meter
            const y0 = 270;
            s += T(20, y0, 'CPU time per second (one core)', 'ki-s', 'start');
            s += R(20, y0 + 10, 650, 30, 'alt', 6) + R(20, y0 + 10, Math.min(650, 650 * m.load), 30, over ? 'bad' : 'full', 6);
            s += T(30, y0 + 30, Math.round(m.load * 100) + '%' + (over ? ' wanted, 100% available' : ''), over ? 'ki-w' : 'ki-w', 'start');
            s += T(20, y0 + 70, `attack ${st.atk.toFixed(1)} Mpps × ${m.atkCost} ns   +   legit 0.5 Mpps × ${m.legitCost} ns`, 'ki-m', 'start');
            s += T(20, y0 + 94, `legit traffic delivered: ${Math.round(m.legitOut / 0.5 * 100)}%`, 'ki-b', 'start', over ? 'style="fill:var(--bad)"' : '');
            s += T(670, y0 + 94, 'costs per packet are illustrative', 'ki-s', 'end');
            api.svg(SVG(W, 380, s));
          };
          anim(api, now => draw(now));
          const o = over(api, `<button class="sbtn ${st.xm === 'none' ? 'pri' : ''}" data-m="none">No filter</button><button class="sbtn ${st.xm === 'ipt' ? 'pri' : ''}" data-m="ipt">iptables DROP</button><button class="sbtn ${st.xm === 'xdp' ? 'pri' : ''}" data-m="xdp">XDP_DROP</button>
            <span class="slider">flood <input type="range" min="0" max="12" step="0.5" value="${st.atk}" id="eb-atk"> <b id="eb-atkv">${st.atk} Mpps</b></span>`);
          o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.xm = b.dataset.m; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); api.refresh(); if (st.xm === 'xdp' && st.atk >= 6) api.toast('Same flood, a fraction of the CPU'); });
          o.querySelector('#eb-atk').oninput = e => { st.atk = +e.target.value; o.querySelector('#eb-atkv').textContent = st.atk + ' Mpps'; api.refresh(); };
        },
        code: st => st.xm === 'ipt'
          ? code('The iptables version', ['$ sudo iptables -I INPUT \\', '      -s 203.0.113.0/24 -j DROP', '', '# runs at the netfilter INPUT hook:', '# the driver already built an sk_buff,', '# GRO ran, IP checked the header...', '', '$ sudo iptables -L INPUT -v -n', 'pkts bytes target prot source', '  9M  540M DROP   all  203.0.113.0/24'], [0, 1], 'sh')
          : code('drop.bpf.c (XDP)', ['SEC("xdp")', 'int drop_flood(struct xdp_md *ctx)', '{', '  void *data = (void *)(long)ctx->data;', '  void *end  = (void *)(long)ctx->data_end;', '  struct ethhdr *eth = data;', '  struct iphdr *ip = (void *)(eth + 1);', '  // the verifier insists on this check', '  if ((void *)(ip + 1) > end)', '    return XDP_PASS;', '  if (eth->h_proto != bpf_htons(ETH_P_IP))', '    return XDP_PASS;', '  // 203.0.113.0/24 = 0xcb007100', '  if ((ip->saddr & bpf_htonl(0xffffff00))', '      == bpf_htonl(0xcb007100))', '    return XDP_DROP;', '  return XDP_PASS;', '}', ['$ ip link set dev eth0 xdp obj drop.o sec xdp', 'sh']], st.xm === 'xdp' ? [13, 14, 15] : [8, 9]),
        panel: st => { const m = xdpModel(st.xm, st.atk); return { title: 'Under attack', rows: [{ k: 'Filter', v: { none: 'none', ipt: 'iptables', xdp: 'XDP' }[st.xm] }, { k: 'Cost per attack packet', v: m.atkCost + ' ns' }, { k: 'CPU wanted', v: Math.round(m.load * 100) + '%', hl: m.load > 1 }, { k: 'Legit delivered', v: Math.round(m.legitOut / 0.5 * 100) + '%', hl: true }],
          foot: 'XDP can also <code>XDP_TX</code> (bounce out the same NIC) or <code>XDP_REDIRECT</code> (another NIC, a CPU, or an AF_XDP socket in user space).' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Deep dive: why the verifier matters', tag: 'Deep dive',
        body: `<p>The verifier is the whole safety argument: programs <b>terminate</b>, touch only memory proven valid, and call only approved <b>helpers</b>. That's why companies run BPF across production fleets. It isn't perfect: verifier bugs have been exploitable (CVE-2021-3490), so most distros allow BPF for <b>root only</b>.</p>
               <p>Click a real user to see its hooks.</p>`,
        note: ['Check yours', '<code>sysctl kernel.unprivileged_bpf_disabled</code>: 1 or 2 means only privileged users (CAP_BPF) may load programs. That has been the default since Linux 5.16.'],
        scene(api) {
          const st = api.st; let t = 0;
          const pos = { uprobe: [120, 70], tp: [120, 140], kprobe: [120, 200], lsm: [120, 260], perf: [120, 320], cgroup: [270, 140], tc: [270, 230], xdp: [270, 320] };
          const draw = () => {
            t++;
            const u = USERS.find(x => x.k === st.us);
            let s = R(10, 20, 360, 340, 'alt', 12) + T(270, 44, 'network', 'ki-s') + T(120, 44, 'tracing & security', 'ki-s');
            Object.entries(pos).forEach(([k, [x, y]]) => {
              const on = u.h.includes(k), name = HOOKS.find(h => h.k === k).n;
              s += R(x - 64, y - 17, 128, 34, on ? ((t % 4 < 2) ? 'hot' : 'on') : '', 17) + T(x, y + 5, name, on ? 'ki-b' : 'ki-t', 'middle', 'style="font-size:12px"');
            });
            s += L(270, 157, 270, 213, 'thin') + L(270, 247, 270, 303, 'thin');
            USERS.forEach((x, i) => {
              const cx = 390 + (i % 2) * 145, cy = 20 + Math.floor(i / 2) * 64, sel = x.k === st.us;
              s += `<g data-id="${x.k}">` + R(cx, cy, 136, 54, sel ? 'full' : '', 10) + T(cx + 68, cy + 26, x.n, sel ? 'ki-wb' : 'ki-b', 'middle', 'style="font-size:12.5px"') + T(cx + 68, cy + 43, x.h.length > 2 ? x.h.length + ' hooks' : x.h.map(k => HOOKS.find(h => h.k === k).n).join(' · '), sel ? 'ki-w' : 'ki-s', 'middle', 'style="font-size:10px"') + '</g>';
            });
            // description, wrapped manually
            const words = u.d.split(' '), lines = ['']; words.forEach(w => { if ((lines[lines.length - 1] + ' ' + w).length > 88) lines.push(w); else lines[lines.length - 1] += (lines[lines.length - 1] ? ' ' : '') + w; });
            s += R(10, 376, 670, 30 + lines.length * 18, 'dark', 12);
            s += T(26, 398, u.n, 'ki-wb', 'start');
            lines.forEach((l, i) => s += T(26, 418 + i * 18, esc(l), 'ki-w', 'start', 'style="font:600 12px var(--sans)"'));
            api.svg(SVG(W, 470, s));
          };
          onId(api, k => { st.us = k; draw(); api.refresh(); });
          every(api, draw, 300); draw();
        },
        code: () => code('What the verifier enforces', ['// 1. terminates: bounded loops only,', '//    at most 1,000,000 insns explored', '// 2. memory safety: every pointer is', '//    typed and bounds-checked', '// 3. NULL checks before dereference', '// 4. only allowed helpers / kfuncs', '//    for this program type', '// 5. stack: 512 bytes', '// 6. no kernel addresses leaked to', '//    unprivileged users', '', '$ sysctl kernel.unprivileged_bpf_disabled', 'kernel.unprivileged_bpf_disabled = 2'], []),
        panel: st => { const u = USERS.find(x => x.k === st.us); return { title: u.n, rows: u.h.map(k => ({ k: 'hook', v: HOOKS.find(h => h.k === k).n, hl: true })), foot: 'Modules are trusted blindly; BPF programs are <b>proven</b> safe first. That difference is why eBPF spread so fast.' }; },
      },
      // 7 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Write C or a bpftrace one-liner, compile to bytecode, pass the verifier, JIT, attach, read maps. Click the pipeline to recall each part. Next: the <b>network stack</b> that XDP sits in front of.</p>`,
        quiz: [
          { q: 'Why does the verifier reject <code>*val += 1</code> right after <code>bpf_map_lookup_elem()</code>?', o: ['Maps are read-only', 'The lookup may return NULL, so the pointer must be checked first', 'Atomics are not allowed', 'The stack is too small'], a: 1, why: 'The return type is map_value_or_null; only after an if (val) branch does it become a usable map_value.' },
          { q: 'Where does an XDP program run?', o: ['In user space', 'In the NIC driver, before an sk_buff is allocated', 'In the iptables INPUT chain', 'Inside the socket buffer'], a: 1, why: 'That early position is why XDP can drop tens of millions of packets per second per core.' },
          { q: 'How does <code>@[comm] = count()</code> stay cheap on a busy machine?', o: ['It samples 1% of events', 'Counts are kept in a kernel map; user space reads totals only', 'It runs in a separate VM', 'It disables interrupts'], a: 1, why: 'Aggregating in a map avoids copying every event to user space.' },
        ],
        scene(api) {
          const st = api.st;
          const parts = { src: 'C / bpftrace: what you write', byte: 'bytecode: 11 registers, 8-byte insns', ver: 'verifier: proves every path safe', jit: 'JIT: native machine code', hook: 'hook: kprobe, tracepoint, XDP, …', map: 'map: shared with user space' };
          const draw = () => {
            Iso.reset(30); let s = Iso.box(-0.6, -0.6, -0.4, 14.2, 5.2, 0.4, { cls: 'board' });
            const B = [['src', 0, 0, 'C'], ['byte', 2.3, 0, 'BC'], ['ver', 4.6, 0, 'VER'], ['jit', 6.9, 0, 'JIT'], ['hook', 9.2, 0, 'HOOK'], ['map', 11.5, 0, 'MAP']];
            s += Iso.line([[0.9, 3, 0.05], [12.4, 3, 0.05]], 'wire' + (st.rc ? ' live' : ''));
            B.forEach(([id, x, y, lab]) => s += Iso.box(x, y, 0, 1.8, 2, st.rc === id ? 1.5 : id === 'ver' ? 1.1 : 0.8, { cls: 'click' + (st.rc === id ? ' on' : ''), id, extra: Iso.textL(x + 0.9, y + 2, 0.4, lab, 'big', 11) }));
            if (st.rc) { const b = B.find(q => q[0] === st.rc); s += Iso.pill(b[1] + 0.9, 1, 1.5, parts[st.rc], 'acc', 110); }
            api.svg(Iso.svg(s, 40, 560, 360));
          };
          onId(api, id => { st.rc = id; draw(); });
          draw();
        },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Verifier', sub: 'types, bounds, NULL, loops', v: 'safe' }, { k: 'JIT', sub: 'bytecode → native', v: 'fast' }, { k: 'Hooks', sub: 'kprobe, tracepoint, uprobe', v: 'attach' }, { k: 'Maps', sub: 'kernel ↔ user data', v: 'bpftool' }, { k: 'XDP', sub: 'drop in the driver', v: 'Mpps' }] }),
      },
    ],
  });
})();
