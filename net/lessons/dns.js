// Networks course · lesson 'dns' (NETK helper + lesson)
(() => {
  // Shared helpers for the Computer Networks course. Every lesson carries this guarded copy,
  // because load order is not guaranteed.
  window.NETK = window.NETK || (() => {
    if (!document.getElementById('nk-css')) {
      const css = document.createElement('style'); css.id = 'nk-css';
      css.textContent = `svg .nk-t{fill:var(--ink);font:600 12px var(--sans)} svg .nk-b{fill:var(--ink);font:800 14px var(--sans)} svg .nk-h{fill:var(--ink);font:800 17px var(--sans)}
        svg .nk-s{fill:var(--ink2);font:600 11px var(--mono)} svg .nk-m{fill:var(--ink);font:700 12px var(--mono)} svg .nk-w{fill:#fff;font:700 12px var(--mono)} svg .nk-wb{fill:#fff;font:800 14px var(--sans)}
        svg .nk-r{fill:var(--panel);stroke:var(--line);stroke-width:1.5} svg .nk-r.alt{fill:var(--panel2)} svg .nk-r.acc{fill:var(--accent-soft);stroke:var(--accent)}
        svg .nk-r.on{fill:var(--on-soft);stroke:var(--on);stroke-width:2.5} svg .nk-r.full{fill:var(--accent);stroke:var(--accent)} svg .nk-r.hot{fill:var(--on);stroke:var(--on)}
        svg .nk-r.bad{fill:var(--bad);stroke:var(--bad)} svg .nk-r.badsoft{fill:color-mix(in srgb,var(--bad) 16%,var(--panel));stroke:var(--bad);stroke-width:2}
        svg .nk-r.good{fill:#3fa34d;stroke:#3fa34d} svg .nk-r.goodsoft{fill:color-mix(in srgb,#3fa34d 18%,var(--panel));stroke:#3fa34d;stroke-width:2}
        svg .nk-r.dark{fill:var(--face-l);stroke:var(--face-l)} svg .nk-r.grey{fill:var(--ink3);stroke:var(--ink3)}
        svg .nk-r.soft{fill:color-mix(in srgb,var(--accent) 35%,var(--panel));stroke:none} svg .nk-r.ghost{fill:none;stroke:var(--ink3);stroke-dasharray:5 4}
        svg .nk-r.term{fill:#1b1d22;stroke:#30333a}
        svg .nk-tt{fill:#d7dae0;font:600 11.5px var(--mono)} svg .nk-tg{fill:#7fd6a0;font:700 11.5px var(--mono)} svg .nk-ty{fill:#f0c674;font:600 11.5px var(--mono)}
        svg .nk-tr{fill:#ff8a80;font:700 11.5px var(--mono)} svg .nk-tc{fill:#8b9099;font:600 11.5px var(--mono)}
        svg .nk-l{stroke:var(--ink3);stroke-width:2;fill:none} svg .nk-l.live{stroke:var(--on);stroke-width:3;stroke-dasharray:8 6;animation:nk-flow .5s linear infinite}
        svg .nk-l.acc{stroke:var(--accent);stroke-width:2.5} svg .nk-l.on{stroke:var(--on);stroke-width:3} svg .nk-l.bad{stroke:var(--bad);stroke-width:2.5} svg .nk-l.good{stroke:#3fa34d;stroke-width:2.5}
        svg .nk-l.thin{stroke-width:1;stroke:var(--line)} svg .nk-l.dash{stroke-dasharray:5 4} svg .nk-l.fat{stroke-width:5}
        svg .nk-dot{fill:var(--accent)} svg .nk-dot.on{fill:var(--on)} svg .nk-dot.bad{fill:var(--bad)} svg .nk-dot.good{fill:#3fa34d} svg .nk-dot.ink{fill:var(--ink3)}
        svg .nk-land{fill:color-mix(in srgb,var(--ink3) 22%,var(--panel));stroke:color-mix(in srgb,var(--ink3) 40%,var(--panel));stroke-width:1}
        svg .nk-sea{fill:color-mix(in srgb,var(--accent) 7%,var(--panel))}
        svg [data-id]{cursor:pointer} svg g[data-id]:hover .nk-r{stroke:var(--accent);stroke-width:2.5}
        a.nk-a{color:var(--accent);font-weight:700}
        svg .nk-pop{animation:nk-pop .35s ease-out} @keyframes nk-pop{from{opacity:0}}
        @keyframes nk-flow{to{stroke-dashoffset:-14}} @keyframes nk-blink{50%{opacity:.2}} svg .nk-blink{animation:nk-blink 1s step-end infinite}`;
      document.head.appendChild(css);
    }
    const SVG = (w, h, s) => `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><defs>
      <marker id="nk-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink3)"/></marker>
      <marker id="nk-ara" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--accent)"/></marker>
      <marker id="nk-aro" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--on)"/></marker>
      <marker id="nk-arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--bad)"/></marker></defs>${s}</svg>`;
    const R = (x, y, w, h, c = '', rx = 8, ex = '') => `<rect class="nk-r ${c}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" ${ex}/>`;
    const T = (x, y, s, c = 'nk-t', a = 'middle', ex = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" ${ex}>${s}</text>`;
    const L = (x1, y1, x2, y2, c = '', ex = '') => `<line class="nk-l ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ex}/>`;
    const P = (d, c = '', ex = '') => `<path class="nk-l ${c}" d="${d}" ${ex}/>`;
    const C = (x, y, r, c = '', ex = '') => `<circle class="nk-dot ${c}" cx="${x}" cy="${y}" r="${r}" ${ex}/>`;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const fmt = n => Math.round(n).toLocaleString('en-US');
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    // seeded random numbers (mulberry32), so simulations are repeatable
    const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    // terminal: lines are strings or [text, cls]; long lines wrap; only the last lines that fit are shown
    function term(x, y, w, h, lines, title) {
      const cw = 6.95, max = Math.max(10, Math.floor((w - 20) / cw)), lh = 16.5, top = title ? 22 : 8;
      const rows = [];
      lines.forEach(l => {
        let [t, c] = Array.isArray(l) ? l : [l, null];
        if (!c) c = t.startsWith('$ ') ? 'p' : t.startsWith(';') ? 'nk-tc' : 'nk-tt';
        let first = true;
        do { rows.push([t.slice(0, max), c, first]); t = t.slice(max); first = false; } while (t.length);
      });
      const fit = Math.floor((h - top - 8) / lh), vis = rows.slice(-fit);
      let s = R(x, y, w, h, 'term', 9);
      if (title) s += `<circle cx="${x + 13}" cy="${y + 11}" r="3.5" fill="#ff5f57"/><circle cx="${x + 25}" cy="${y + 11}" r="3.5" fill="#febc2e"/><circle cx="${x + 37}" cy="${y + 11}" r="3.5" fill="#28c840"/>` + T(x + w / 2, y + 15, esc(title), 'nk-tc');
      vis.forEach(([t, c, first], i) => {
        const yy = y + top + 13 + i * lh;
        if (c === 'p') s += `<text class="nk-tt" x="${x + 10}" y="${yy}" xml:space="preserve">` + (first ? `<tspan class="nk-tg">$</tspan>${esc(t.slice(1))}` : esc(t)) + '</text>';
        else s += `<text class="${c}" x="${x + 10}" y="${yy}" xml:space="preserve">${esc(t)}</text>`;
      });
      return s;
    }
    // syntax-coloured code panel; a line may be [text, lang] to override the language
    const KW = new Set(('static const struct int void char long unsigned return if else while for do break continue sizeof bool true false NULL ' +
      'def in import from not and or None True False elif lambda class yield with as let var function new').split(' '));
    function hlLine(line, lang) {
      if (lang === 'txt') return esc(line);
      let out = '', m;
      if (lang === 'sh' || lang === 'dig') {
        const re = lang === 'dig' ? /(;.*$)|("(?:[^"\\]|\\.)*")|(^\$ )|([\s\S])/g : /((?:^|\s)#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|(^\$ )|([\s\S])/g;
        while ((m = re.exec(line))) {
          if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
          else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
          else if (m[3]) out += `<span class="k">$ </span>`;
          else out += esc(m[4]);
        }
        return out;
      }
      if (lang === 'http') {
        // curl -v style: "> " request, "< " response, "* " info
        const mm = line.match(/^([><*] ?)?(.*)$/), pre = mm[1] || '', rest = mm[2];
        if (pre.startsWith('*')) return `<span class="c">${esc(line)}</span>`;
        if (line.startsWith('$ ')) return `<span class="k">$ </span>${esc(line.slice(2))}`;
        let h = esc(rest);
        const st = rest.match(/^(GET|HEAD|POST|PUT|DELETE|PATCH|OPTIONS) (\S+) (HTTP\/[\d.]+)$/), rs = rest.match(/^(HTTP\/[\d.]+) (\d{3})(.*)$/), hd = rest.match(/^([A-Za-z0-9-:]+?):( .*)?$/);
        if (st) h = `<span class="k">${st[1]}</span> <span class="s">${esc(st[2])}</span> ${st[3]}`;
        else if (rs) h = `${rs[1]} <span class="n">${rs[2]}</span>${esc(rs[3])}`;
        else if (hd) h = `<span class="k">${esc(hd[1])}</span>:${esc(hd[2] || '')}`;
        return (pre ? `<span class="c">${esc(pre)}</span>` : '') + h;
      }
      const cm = lang === 'py' ? /(#.*$)/ : /(\/\/.*$|\/\*.*?\*\/|^\s*#\s*\w+)/;
      const re = new RegExp(cm.source + /|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/.source, 'g');
      while ((m = re.exec(line))) {
        if (m[1]) out += /^\s*#\s*(include|define)/.test(m[1]) ? `<span class="k">${esc(m[1])}</span>` : `<span class="c">${esc(m[1])}</span>`;
        else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
        else if (m[3]) out += `<span class="n">${m[3]}</span>`;
        else if (m[4]) out += KW.has(m[4]) ? `<span class="k">${m[4]}</span>` : m[4];
        else out += esc(m[5]);
      }
      return out;
    }
    const code = (title, lines, hl = [], lang = 'c') => ({ title, lines: lines.map(l => Array.isArray(l) ? hlLine(l[0], l[1]) : hlLine(l, lang)), hl });
    const over = (api, html) => api.overlay(html, 'bottom');
    const every = (api, fn, ms) => { const h = setInterval(fn, ms); api.onLeave(() => clearInterval(h)); return h; };
    const anim = (api, fn) => { let id, on = true; const f = () => { if (!on) return; if (fn(performance.now()) !== false) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); api.onLeave(() => { on = false; cancelAnimationFrame(id); }); };
    const onId = (api, fn) => api.stage.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) fn(g.dataset.id, g, e); });
    const onBtn = (o, fn) => o.addEventListener('click', e => { const b = e.target.closest('button'); if (b) fn(b, b.dataset); });
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const cc = (id, label) => `<a class="nk-a" href="../computer/index.html#/${id}">${label}</a>`;
    const slider = (id, label, min, max, val, step = 1, shown = val) => `<span class="slider">${label} <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"> <b id="${id}-v">${shown}</b></span>`;
    // recap scene: a clickable isometric stack, one slab per idea
    function recap(api, items, key = 'rc') {
      const st = api.st;
      const draw = () => {
        Iso.reset(28); let s = '';
        s += Iso.box(-0.6, -0.6, -0.4, 6.2, 6.2, 0.4, { cls: 'board' });
        items.forEach(([id, lab], i) => { const sel = st[key] === id; s += Iso.box(sel ? -0.4 : 0, sel ? -0.4 : 0, i * 0.9, 5, 5, 0.7, { cls: 'click' + (sel ? ' on' : ''), id, extra: Iso.textL(2.5 - (sel ? 0.4 : 0), 5 - (sel ? 0.4 : 0), i * 0.9 + 0.35, lab, 'big', 11) }); });
        if (st[key]) { const i = items.findIndex(b => b[0] === st[key]); s += Iso.pill(2.5, 2.5, i * 0.9 + 0.7, items[i][2], 'acc', 70 + (items.length - 1 - i) * 10); }
        api.svg(Iso.svg(s, 40, 560, 400));
      };
      onId(api, id => { st[key] = id; draw(); });
      draw();
    }
    return { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, hlLine, over, every, anim, onId, onBtn, ease, cc, slider, recap };
  })();
})();
// Networks course · DNS: Names to Addresses
(() => {
  const { SVG, R, T, L, P, C, esc, fmt, clamp, rng, term, code, over, every, anim, onId, onBtn, ease, cc, slider, recap } = window.NETK;
  const W = 690;

  // ---------- step 1: the name tree ----------
  const BASE = ['www.example.com', 'mail.example.com', 'www.google.com', 'en.wikipedia.org', 'www.bbc.co.uk'];
  const kindOf = (n, par) => n.d === 0 ? 'root' : n.d === 1 ? 'tld' : (n.d === 2 && n.l === 'co' && par.l === 'uk') ? 'sfx' : (par && par.k === 'sfx') ? 'zone' : n.d === 2 ? 'zone' : 'host';
  function buildTree(extra) {
    const root = { l: '.', kids: [], d: 0, full: '.', k: 'root' };
    const add = (name, isX) => {
      const labs = name.split('.').filter(Boolean).reverse(); let n = root; const path = [root];
      labs.forEach((lab, i) => {
        let k = n.kids.find(c => c.l === lab);
        if (!k) { k = { l: lab, kids: [], d: i + 1, full: labs.slice(0, i + 1).reverse().join('.') + '.', x: 0, isNew: isX }; k.k = kindOf(k, n); n.kids.push(k); }
        n = k; path.push(k);
      });
      return path;
    };
    BASE.forEach(nm => add(nm, false));
    const path = extra ? add(extra, true) : [];
    let leaf = 0; const all = [];
    const lay = (n, par) => { n.par = par; all.push(n); if (!n.kids.length) n.x = leaf++; else { n.kids.forEach(c => lay(c, n)); n.x = (n.kids[0].x + n.kids[n.kids.length - 1].x) / 2; } };
    lay(root, null);
    return { all, path, leaves: leaf };
  }
  const KINFO = {
    root: ['The root zone', 'Run under IANA; served by 13 root server names (a to m.root-servers.net), each copied to hundreds of anycast sites.'],
    tld: ['A top-level domain', 'Delegated by the root with NS records. Example: .com is run by Verisign on a.gtld-servers.net … m.gtld-servers.net.'],
    sfx: ['A public suffix', 'co.uk is a level where people register names, served by the same registry (Nominet) as .uk itself.'],
    zone: ['A domain someone registered', 'Delegated by its parent with NS records. Its owner runs (or rents) the authoritative servers.'],
    host: ['A name inside a zone', 'No delegation here: it is just a record (A, AAAA, CNAME…) in its parent zone\'s file.'],
  };
  const validName = s => /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.){1,4}[a-z]{2,63}\.?$/i.test(s);

  // ---------- step 2: iterative resolution ----------
  const TR = {
    'www.example.com': {
      hops: [
        { k: 'root', n: 'Root server', srv: 'a.root-servers.net', ip: '198.41.0.4', rtt: 14, ans: 'go ask com.: a.gtld-servers.net', dig: ['com.                 172800 IN NS a.gtld-servers.net.', 'com.                 172800 IN NS b.gtld-servers.net.', ';; Received 1170 bytes from 198.41.0.4#53(a.root-servers.net) in 14 ms'] },
        { k: 'tld', n: '.com TLD server', srv: 'a.gtld-servers.net', ip: '192.5.6.30', rtt: 22, ans: 'go ask example.com.: a.iana-servers.net', dig: ['example.com.         172800 IN NS a.iana-servers.net.', 'example.com.         172800 IN NS b.iana-servers.net.', ';; Received 332 bytes from 192.5.6.30#53(a.gtld-servers.net) in 22 ms'] },
        { k: 'auth', n: 'Authoritative', srv: 'a.iana-servers.net', ip: '199.43.135.53', rtt: 48, ans: 'www.example.com. A 93.184.216.34 (aa)', dig: ['www.example.com.     3600   IN A  93.184.216.34', ';; Received 60 bytes from 199.43.135.53#53(a.iana-servers.net) in 48 ms'] },
      ], ip: '93.184.216.34',
    },
    'en.wikipedia.org': {
      hops: [
        { k: 'root', n: 'Root server', srv: 'k.root-servers.net', ip: '193.0.14.129', rtt: 11, ans: 'go ask org.: a0.org.afilias-nst.info', dig: ['org.                 172800 IN NS a0.org.afilias-nst.info.', 'org.                 172800 IN NS b0.org.afilias-nst.org.', ';; Received 781 bytes from 193.0.14.129#53(k.root-servers.net) in 11 ms'] },
        { k: 'tld', n: '.org TLD server', srv: 'a0.org.afilias-nst.info', ip: '199.19.56.1', rtt: 25, ans: 'go ask wikipedia.org.: ns0.wikimedia.org', dig: ['wikipedia.org.       86400  IN NS ns0.wikimedia.org.', 'wikipedia.org.       86400  IN NS ns1.wikimedia.org.', ';; Received 664 bytes from 199.19.56.1#53(a0.org.afilias-nst.info) in 25 ms'] },
        { k: 'auth', n: 'Authoritative', srv: 'ns0.wikimedia.org', ip: '208.80.154.238', rtt: 81, ans: 'CNAME dyna.wikimedia.org → A 208.80.154.224', dig: ['en.wikipedia.org.    86400  IN CNAME dyna.wikimedia.org.', 'dyna.wikimedia.org.  600    IN A  208.80.154.224', ';; Received 98 bytes from 208.80.154.238#53(ns0.wikimedia.org) in 81 ms'] },
      ], ip: '208.80.154.224',
    },
  };
  Object.values(TR).forEach(t => t.hops.forEach(h => h.dig = h.dig.map(l => l.replace(/ {2,}/g, ' '))));
  const STUB_RTT = 8;
  // message i (1..8): [from, to, label]
  const msgs = tr => [null, ['pc', 'res', 'A? (recursion desired)'], ['res', 'root', 'A?'], ['root', 'res', 'referral'], ['res', 'tld', 'A?'], ['tld', 'res', 'referral'], ['res', 'auth', 'A?'], ['auth', 'res', 'answer'], ['res', 'pc', tr.ip]];
  const APOS = { pc: [20, 196], res: [210, 196], root: [470, 52], tld: [470, 196], auth: [470, 340] };
  const msTo = (tr, i) => { let t = 0; for (let k = 1; k <= i; k++) { if (k === 1 || k === 8) t += STUB_RTT / 2; else t += tr.hops[Math.floor((k - 2) / 2)].rtt / 2; } return Math.round(t); };

  // ---------- step 3: records ----------
  const ZONE = [
    ['$ORIGIN example.com.', ''], ['$TTL 3600', ''],
    ['@     IN SOA   ns1 hostmaster (2026120501 …)', 'SOA'],
    ['@     IN NS    ns1.example.com.', 'NS'], ['@     IN NS    ns2.provider.example.', 'NS'],
    ['@     IN A     192.0.2.10', 'A'], ['www   IN A     192.0.2.10', 'A'],
    ['www   IN AAAA  2001:db8::10', 'AAAA'],
    ['shop  IN CNAME shop.cdn.example.net.', 'CNAME'],
    ['@     IN MX 10 mx1.example.com.', 'MX'], ['@     IN MX 20 mx2.example.com.', 'MX'],
    ['@     IN TXT   "v=spf1 mx -all"', 'TXT'], ['_dmarc IN TXT  "v=DMARC1; p=reject"', 'TXT'],
    ['ns1   IN A     192.0.2.53', 'NS'], ['mx1   IN A     192.0.2.25', 'MX'], ['mx2   IN A     198.51.100.25', 'MX'],
  ];
  const RT = {
    A: { what: 'name → IPv4 address', dig: ['$ dig www.example.com A +noall +answer', 'www.example.com.  3600 IN A 192.0.2.10'] },
    AAAA: { what: 'name → IPv6 address (128 bits)', dig: ['$ dig www.example.com AAAA +noall +answer', 'www.example.com.  3600 IN AAAA 2001:db8::10'] },
    CNAME: { what: 'this name is an alias of another name', dig: ['$ dig shop.example.com +noall +answer', 'shop.example.com.      3600 IN CNAME shop.cdn.example.net.', 'shop.cdn.example.net.  60   IN A     198.51.100.7'] },
    MX: { what: 'where to deliver e-mail for the domain', dig: ['$ dig example.com MX +noall +answer', 'example.com.  3600 IN MX 10 mx1.example.com.', 'example.com.  3600 IN MX 20 mx2.example.com.'] },
    NS: { what: 'which servers are authoritative for the zone', dig: ['$ dig example.com NS +noall +answer', 'example.com.  3600 IN NS ns1.example.com.', 'example.com.  3600 IN NS ns2.provider.example.'] },
    TXT: { what: 'free text: mail policy (SPF, DMARC), ownership proofs', dig: ['$ dig example.com TXT +noall +answer', 'example.com.  3600 IN TXT "v=spf1 mx -all"', '$ dig _dmarc.example.com TXT +short', '"v=DMARC1; p=reject"'] },
  };

  // ---------- step 4: cache ----------
  const ROOTNS = 518400, COMNS = 172800, EXNS = 86400, MXTTL = 3600, NEGTTL = 300;
  const QS = { www: ['www.example.com.', 'A', '93.184.216.34'], mx: ['example.com.', 'MX', '10 mx1.example.com.'], nope: ['nope.example.com.', 'A', 'NXDOMAIN'] };
  function cacheAsk(ck, q) {
    const now = ck.t, [n, t, v] = QS[q], live = e => e && now < e.at + e.ttl;
    const get = (nn, tt) => ck.ents.find(e => e.n === nn && e.t === tt);
    const put = (nn, tt, vv, ttl) => { const e = get(nn, tt); if (e) Object.assign(e, { v: vv, ttl, at: now }); else ck.ents.push({ n: nn, t: tt, v: vv, ttl, at: now }); };
    const hit = get(n, t);
    if (live(hit)) { ck.hits++; ck.last = { q, hit: true, hops: [], rem: hit.at + hit.ttl - now }; return; }
    const hops = [];
    if (!live(get('example.com.', 'NS'))) {
      if (!live(get('com.', 'NS'))) { hops.push('root'); put('com.', 'NS', 'a.gtld-servers.net.', COMNS); }
      hops.push('com'); put('example.com.', 'NS', 'a.iana-servers.net.', EXNS);
    }
    hops.push('auth');
    const ttl = q === 'www' ? ck.wttl : q === 'mx' ? MXTTL : NEGTTL;
    put(n, t, v, ttl);
    ck.miss++; ck.up += hops.length; ck.last = { q, hit: false, hops, rem: ttl };
  }
  const fmtT = s => s >= 86400 ? (s / 86400).toFixed(s % 86400 ? 1 : 0) + ' d' : s >= 3600 ? (s / 3600).toFixed(s % 3600 ? 1 : 0) + ' h' : s >= 60 ? Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + (s % 60) + ' s' : '') : s + ' s';

  // ---------- step 5: wire format ----------
  const QT = { A: 1, AAAA: 28, MX: 15, TXT: 16, NS: 2, CNAME: 5 };
  function wire(pk) {
    const g = []; // [bytes[], field, label]
    const b16 = v => [(v >> 8) & 255, v & 255];
    g.push([b16(pk.id), 'id', 'ID']);
    const flags = (pk.rd ? 0x0100 : 0) | (pk.cd ? 0x0010 : 0);
    g.push([b16(flags), 'flags', 'flags']);
    g.push([b16(1), 'cnt', 'QDCOUNT']); g.push([b16(0), 'cnt', 'ANCOUNT']); g.push([b16(0), 'cnt', 'NSCOUNT']); g.push([b16(pk.edns ? 1 : 0), 'cnt', 'ARCOUNT']);
    pk.name.replace(/\.$/, '').split('.').forEach(lab => { g.push([[lab.length], 'len', 'len ' + lab.length]); g.push([[...lab].map(c => c.charCodeAt(0) & 255), 'lab', lab]); });
    g.push([[0], 'len', 'root']);
    g.push([b16(QT[pk.qt]), 'qt', 'QTYPE ' + pk.qt]); g.push([b16(1), 'qt', 'QCLASS IN']);
    if (pk.edns) g.push([[0, 0, 41, 16, 0, 0, 0, pk.do ? 128 : 0, 0, 0, 0], 'edns', 'OPT: 4096 B' + (pk.do ? ', DO' : '')]);
    return g;
  }
  const FINFO = {
    id: ['ID (16 bits)', 'Random number chosen by the asker. The reply must echo it, or it is ignored.'],
    flags: ['Flags (16 bits)', 'QR query/response · OPCODE · AA authoritative · TC truncated · RD recursion desired · RA available · AD/CD (DNSSEC) · RCODE (0 ok, 3 NXDOMAIN).'],
    cnt: ['Counts', 'How many entries follow in the question, answer, authority and additional sections.'],
    len: ['Length byte', 'Each label is written as its length (≤ 63) then its bytes. A zero byte is the root: the end of the name.'],
    lab: ['Label bytes', 'The characters of one label, in ASCII. No dots are sent on the wire!'],
    qt: ['Type and class', 'QTYPE says which record (A = 1, NS = 2, CNAME = 5, MX = 15, TXT = 16, AAAA = 28). QCLASS 1 = IN, the internet.'],
    edns: ['EDNS(0) OPT record', 'A pseudo-record (type 41) that says "I accept UDP replies up to 4096 bytes". The DO bit asks for DNSSEC signatures.'],
  };

  // ---------- step 7: DNSSEC (toy hash, the structure is real) ----------
  const fnv = s => { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
  const sign = (data, key) => fnv(data + '|' + key);
  function chain(sec) {
    const keys = { root: 'root-key-20326', com: 'com-key-19718', ex: sec.badKey ? 'evil-key-666' : 'example-key-370' };
    const realEx = 'example-key-370', aRec = sec.tamper ? 'www A 6.6.6.6' : 'www A 93.184.216.34';
    const steps = [
      { z: 0, t: 'Trust anchor = root DNSKEY?', ok: true, d: 'resolver ships with root KSK tag 20326' },
      { z: 0, t: 'root DNSKEY signs DS(com)', ok: true, d: 'RRSIG checks out with the root key' },
      { z: 1, t: 'DS(com) = hash(com DNSKEY)?', ok: fnv(keys.com) === fnv('com-key-19718'), d: 'DS ' + fnv('com-key-19718') },
      { z: 1, t: 'com DNSKEY signs DS(example.com)', ok: true, d: 'RRSIG checks out with the com key' },
      { z: 2, t: 'DS(example.com) = hash(example DNSKEY)?', ok: fnv(keys.ex) === fnv(realEx), d: 'DS says ' + fnv(realEx) + ', key hashes to ' + fnv(keys.ex) },
      { z: 2, t: 'example DNSKEY signs the A record', ok: sign(aRec, keys.ex) === sign('www A 93.184.216.34', keys.ex) || false, d: 'RRSIG ' + sign('www A 93.184.216.34', realEx) + ' vs ' + sign(aRec, keys.ex) },
    ];
    if (sec.badKey) steps[5].ok = false;
    return { steps, aRec };
  }

  Course.register({
    id: 'dns',
    state: () => ({
      tr: { name: 'www.bbc.co.uk', sel: 'www.bbc.co.uk.' },
      rs: { name: 'www.example.com', i: 0, f: 1 },
      rec: { t: 'A', mxDown: false, chase: 0 },
      ck: { t: 0, ents: [], hits: 0, miss: 0, up: 0, last: null, wttl: 300 },
      pk: { name: 'www.example.com', qt: 'A', id: 0x3c1f, rd: true, cd: false, edns: true, do: false, sel: 'id', forged: 0, races: 0, won: 0, port: false },
      pv: { mode: 'udp', f: 0, forge: null },
      sec: { tamper: false, badKey: false, n: 0 },
      rc: null,
    }),
    steps: [
      // 1 ─────────────────────────────
      {
        title: 'A tree of names', tag: 'Concept',
        body: `<p>A DNS name is read <b>right to left</b>. The invisible dot at the end is the <b>root</b>; then a <b>top-level domain</b> like <code>com</code>; then a name someone registered. Each owner can hand a branch to someone else: a <b>delegation</b>, written as <b>NS</b> records. Each separately run piece is a <b>zone</b>.</p>
               <p>Type a name to grow the tree. Click any node.</p>`,
        note: ['Recap', 'Your <b>stub resolver</b> (in the OS) only asks one server and trusts the answer. The ' + cc('web', 'How the Web Works') + ' lesson met DNS briefly; now we open it up.'],
        scene(api) {
          const st = api.st, tr = st.tr;
          const draw = () => {
            const { all, path, leaves } = buildTree(validName(tr.name) ? tr.name.toLowerCase() : null);
            const X = n => 20 + (n.x + 0.5) * (650 / leaves), Y = n => 26 + n.d * 72;
            const onPath = new Set(path.map(n => n.full));
            let s = '';
            all.forEach(n => { if (n.par) { const del = n.k === 'tld' || n.k === 'zone'; s += L(X(n.par), Y(n.par) + 13, X(n), Y(n) - 13, (onPath.has(n.full) ? 'on' : del ? 'acc' : 'thin') + (del ? ' dash' : '')); if (del) s += T((X(n.par) + X(n)) / 2 + 9, (Y(n.par) + Y(n)) / 2 + 3, 'NS', 'nk-s', 'start', 'style="font-size:9.5px;fill:var(--accent)"'); } });
            all.forEach(n => {
              const w = Math.max(30, n.l.length * 8 + 18), sel = tr.sel === n.full, on = onPath.has(n.full);
              const cls = sel ? 'hot' : on ? 'on' : n.k === 'root' ? 'dark' : n.k === 'tld' || n.k === 'sfx' ? 'acc' : n.k === 'zone' ? 'soft' : '';
              s += `<g data-id="${n.full}">` + R(X(n) - w / 2, Y(n) - 13, w, 26, cls, 13) + T(X(n), Y(n) + 4, esc(n.l), cls === 'dark' || cls === 'hot' ? 'nk-w' : 'nk-m') + '</g>';
            });
            const sel = all.find(n => n.full === tr.sel) || all[0], [h, d] = KINFO[sel.k];
            s += R(16, 344, 658, 50, 'alt', 10) + T(30, 365, `<tspan style="font-weight:800">${esc(sel.full)}</tspan>  ·  ${h}`, 'nk-m', 'start') + T(30, 384, esc(d), 'nk-s', 'start', 'style="fill:var(--ink)"');
            api.svg(SVG(W, 440, s));
          };
          onId(api, id => { tr.sel = id; draw(); api.refresh(); });
          const o = over(api, `<input class="sinput" id="dn-in" value="${esc(tr.name)}" spellcheck="false" style="width:170px;font-size:14px;padding:7px 10px"><button class="sbtn" data-n="maps.google.com">maps.google.com</button><button class="sbtn" data-n="news.bbc.co.uk">news.bbc.co.uk</button><button class="sbtn" data-n="a.b.example.org">a.b.example.org</button>`);
          const inp = o.querySelector('#dn-in');
          inp.addEventListener('input', () => { tr.name = inp.value.trim(); if (validName(tr.name)) tr.sel = tr.name.toLowerCase().replace(/\.?$/, '.'); draw(); api.refresh(); });
          onBtn(o, b => { if (!b.dataset.n) return; tr.name = inp.value = b.dataset.n; tr.sel = tr.name + '.'; draw(); api.refresh(); });
          draw();
        },
        code: st => { const n = validName(st.tr.name) ? st.tr.name.toLowerCase().replace(/\.$/, '') : 'www.example.com'; return code('How your machine starts a lookup (Linux)', ['$ grep hosts /etc/nsswitch.conf', 'hosts: files dns        # /etc/hosts first, then DNS', '$ cat /etc/resolv.conf', 'nameserver 192.168.1.1  # the one server the stub asks', '$ getent hosts ' + n, '# → stub resolver sends one query, waits for one answer', '$ resolvectl query ' + n + '   # systemd-resolved shows its work'], [4], 'sh'); },
        panel: st => { const ok = validName(st.tr.name), labs = ok ? st.tr.name.replace(/\.$/, '').split('.') : []; return { title: 'This name', rows: [{ k: 'Fully qualified', v: ok ? labs.join('.') + '.' : 'not a valid name', hl: true }, { k: 'Labels', sub: 'each ≤ 63 bytes', v: ok ? labs.length : '–' }, { k: 'Top-level domain', v: ok ? labs[labs.length - 1] : '–' }, { k: 'Longest label', v: ok ? Math.max(...labs.map(x => x.length)) + ' chars' : '–' }], foot: 'A whole name is at most 253 characters. Letters are case-insensitive: <code>WWW.Example.COM</code> is the same name.' }; },
      },
      // 2 ─────────────────────────────
      {
        title: 'Following the referrals', tag: 'Play',
        body: `<p>Your stub asks a <b>recursive resolver</b> (your ISP's, or 1.1.1.1, 8.8.8.8) to do the work. It starts at a <b>root server</b>, which doesn't know the answer but gives a <b>referral</b>: "ask the .com servers". They refer it to the domain's <b>authoritative</b> server, which finally answers.</p>
               <p>Resolve a name and watch each message.</p>`,
        note: ['Root servers', 'There are 13 root server names, a to m, run by 12 organisations, but each is <b>anycast</b> from hundreds of sites: well over 1,500 machines worldwide.'],
        scene(api) {
          const st = api.st, rs = st.rs; let t0 = 0, tm = null;
          const draw = now => {
            const tr = TR[rs.name], M = msgs(tr), f = rs.i ? clamp((now - t0) / 650, 0, 1) : 1;
            let s = '';
            const box = (k, title, sub, ip, hot) => { const [x, y] = APOS[k], w = k === 'pc' || k === 'res' ? 170 : 200; return R(x, y, w, 66, hot ? 'on' : k === 'res' ? 'acc' : '', 10) + T(x + w / 2, y + 22, title, 'nk-b') + T(x + w / 2, y + 39, esc(sub), 'nk-s') + T(x + w / 2, y + 55, ip, 'nk-m', 'middle', 'style="font-size:11px"'); };
            // wires
            const cx = k => APOS[k][0] + (k === 'pc' || k === 'res' ? 85 : 100), cy = k => APOS[k][1] + 33;
            s += L(190, cy('pc'), 210, cy('res'), 'thin');
            ['root', 'tld', 'auth'].forEach(k => s += P(`M380,${cy('res')} C425,${cy('res')} 425,${cy(k)} 470,${cy(k)}`, 'thin'));
            const cur = M[rs.i];
            const activeK = cur ? [cur[0], cur[1]] : [];
            s += box('pc', 'Your laptop', 'stub resolver', '192.168.1.20', activeK.includes('pc'));
            s += box('res', 'Recursive resolver', 'does the legwork', '192.168.1.1', activeK.includes('res'));
            tr.hops.forEach(h => s += box(h.k, h.n, h.srv, h.ip, activeK.includes(h.k)));
            // done messages: small ticks on the curves
            for (let k = 2; k <= Math.min(rs.i - (f < 1 ? 1 : 0), 7); k += 2) { const hk = M[k][1]; s += T(560, cy(hk) + 50, '✓ asked', 'nk-s', 'middle', 'style="fill:#3fa34d"'); }
            // moving envelope
            if (cur) {
              const [a, b, lab] = cur, e = ease(f), stubLeg = a === 'pc' || b === 'pc';
              let x, y;
              if (stubLeg) { const x0 = a === 'pc' ? 190 : 210, x1 = a === 'pc' ? 210 : 190; x = x0 + (x1 - x0) * e; y = cy('res') - 0; x = a === 'pc' ? 100 + 200 * e : 300 - 200 * e; y = cy('res') + 52; }
              else {
                const k = a === 'res' ? b : a, y1 = cy(k), y0 = cy('res'), tt = a === 'res' ? e : 1 - e;
                const bz = (p0, p1, p2, p3, t) => (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3;
                x = bz(380, 425, 425, 470, tt); y = bz(y0, y0, y1, y1, tt);
              }
              const isAns = /referral|answer/.test(lab) || b === 'pc', w = Math.max(40, lab.length * 7 + 16);
              s += R(x - w / 2, y - 11, w, 22, isAns ? 'hot' : 'full', 11) + T(x, y + 4, esc(lab), 'nk-w', 'middle', 'style="font-size:11px"');
            }
            // status line
            const hopIdx = rs.i >= 3 ? Math.min(2, Math.floor((rs.i - 3) / 2)) : -1;
            const status = rs.i === 0 ? 'Press Resolve. The resolver\'s cache is empty, so it must start from the root.' : rs.i === 8 ? `Done: ${rs.name} = ${tr.ip}` : rs.i % 2 === 1 && rs.i > 2 ? 'Reply: ' + tr.hops[hopIdx].ans : cur[0] === 'res' ? `Resolver → ${cur[1] === 'root' ? 'root' : cur[1] === 'tld' ? 'TLD' : 'authoritative'}: "A record for ${rs.name}?"` : 'Stub → resolver: "A record for ' + rs.name + '? (RD=1)"';
            s += R(16, 418, 658, 40, rs.i === 8 ? 'goodsoft' : 'alt', 10) + T(345, 443, esc(status), 'nk-m');
            s += T(105, 300, `${msTo(tr, rs.i)} ms`, 'nk-h') + T(105, 318, 'elapsed (one-way delays)', 'nk-s');
            api.svg(SVG(W, 520, s));
          };
          anim(api, now => draw(now));
          const next = () => { if (rs.i >= 8) return false; rs.i++; t0 = performance.now(); api.refresh(); if (rs.i === 8) api.toast(`${TR[rs.name].ip} after 4 servers and ${msTo(TR[rs.name], 8)} ms`); return true; };
          const o = over(api, `<button class="sbtn pri" data-a="go">Resolve ▶</button><button class="sbtn" data-a="step">Step</button>` + Object.keys(TR).map(n => `<button class="sbtn ${rs.name === n ? 'pri' : ''}" data-n="${n}">${n}</button>`).join(''));
          onBtn(o, b => {
            clearInterval(tm);
            if (b.dataset.n) { rs.name = b.dataset.n; rs.i = 0; o.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('pri', x === b)); api.refresh(); return; }
            if (b.dataset.a === 'step') { if (rs.i >= 8) rs.i = 0; next(); }
            if (b.dataset.a === 'go') { rs.i = 0; next(); tm = setInterval(() => { if (!next()) clearInterval(tm); }, 900); }
          });
          api.onLeave(() => clearInterval(tm));
        },
        code: st => {
          const tr = TR[st.rs.name], i = st.rs.i;
          const lines = ['$ dig +trace ' + st.rs.name, '. 518400 IN NS a.root-servers.net.', '. 518400 IN NS b.root-servers.net.', ';; Received 239 bytes from 192.168.1.1#53 in 8 ms'];
          const shown = i >= 3 ? 1 : 0, s2 = i >= 5 ? 1 : 0, s3 = i >= 7 ? 1 : 0;
          if (shown) lines.push(...tr.hops[0].dig); if (s2) lines.push(...tr.hops[1].dig); if (s3) lines.push(...tr.hops[2].dig);
          return code('dig +trace (abridged)', lines, [lines.length - 1], 'dig');
        },
        panel: st => { const tr = TR[st.rs.name], i = st.rs.i; return { title: 'This lookup', rows: [{ k: 'Messages', v: i + ' / 8' }, { k: 'Servers asked', sub: 'by the resolver', v: Math.min(3, Math.max(0, Math.floor(i / 2))) }, { k: 'Elapsed', v: msTo(tr, i) + ' ms', hl: true }, { k: 'Answer', v: i >= 8 ? tr.ip : '…' }], foot: 'The stub asks <b>recursively</b> (RD=1: "get me the final answer"); the resolver asks <b>iteratively</b> and follows referrals itself. <code>dig +trace</code> does the iteration from your machine. Addresses vary by location.' }; },
      },
      // 3 ─────────────────────────────
      {
        title: 'Record types', tag: 'Play',
        body: `<p>A zone is a list of <b>resource records</b>: name, TTL, class, type, data. <b>A</b> and <b>AAAA</b> give addresses; <b>CNAME</b> says "this name is an alias, look up that one"; <b>MX</b> says where mail goes; <b>NS</b> delegates; <b>TXT</b> carries text such as anti-spoofing mail policy.</p>
               <p>Pick a type. Try taking a mail server down.</p>`,
        note: ['CNAME rule', 'A name with a CNAME can have no other records, so the bare domain (<code>example.com</code>) can\'t be a CNAME. DNS hosts work around it with ALIAS/flattening, or use the newer HTTPS record type.'],
        scene(api) {
          const st = api.st, rc = st.rec; let t0 = performance.now();
          const draw = now => {
            const t = rc.t, f = clamp((now - t0) / 1400, 0, 1);
            let s = T(20, 22, 'ZONE FILE · example.com', 'nk-s', 'start');
            s += R(16, 30, 330, 16 * 17 + 14, 'term', 9);
            ZONE.forEach(([line, ty], i) => { const hot = ty === t || (t === 'NS' && ty === 'NS'); s += `<text class="${hot ? 'nk-ty' : ty ? 'nk-tt' : 'nk-tc'}" x="26" y="${50 + i * 17}" xml:space="preserve" style="font-size:10.5px${hot ? ';font-weight:800' : ''}">${esc(line)}</text>`; });
            s += T(20, 16 * 17 + 64, 'addresses are from the documentation ranges', 'nk-s', 'start', 'style="font-size:10px"');
            // right: what it does
            const x0 = 368;
            s += T(x0, 22, t + ': ' + RT[t].what, 'nk-b', 'start', 'style="font-size:12.5px"');
            const node = (x, y, w, txt, sub, cls = '') => R(x, y, w, 46, cls, 9) + T(x + w / 2, y + 20, esc(txt), 'nk-m', 'middle', cls === 'hot' || cls === 'full' || cls === 'bad' ? 'style="fill:#fff"' : '') + (sub ? T(x + w / 2, y + 36, esc(sub), 'nk-s', 'middle', cls === 'hot' || cls === 'full' || cls === 'bad' ? 'style="fill:#fff"' : '') : '');
            const arrow = (x1, y1, x2, y2, lab, live) => L(x1, y1, x2, y2, live ? 'acc' : '', `marker-end="url(#${live ? 'nk-ara' : 'nk-ar'})"`) + (lab ? T((x1 + x2) / 2 + 8, (y1 + y2) / 2 + 4, lab, 'nk-s', 'start') : '');
            if (t === 'A' || t === 'AAAA') {
              s += node(x0, 50, 300, 'www.example.com', 'what you typed', 'acc');
              s += arrow(x0 + 150, 96, x0 + 150, 136, t + ' record', f > 0.3);
              s += node(x0, 140, 300, t === 'A' ? '192.0.2.10' : '2001:db8::10', t === 'A' ? '32-bit IPv4 address' : '128-bit IPv6 address', f > 0.3 ? 'full' : '');
              s += arrow(x0 + 150, 186, x0 + 150, 226, 'connect', f > 0.6);
              s += node(x0 + 60, 230, 180, 'web server', 'port 443', f > 0.6 ? 'on' : '');
              s += T(x0, 310, 'Browsers ask for A and AAAA in parallel and', 'nk-s', 'start') + T(x0, 326, 'race both ("Happy Eyeballs"), preferring IPv6.', 'nk-s', 'start');
            } else if (t === 'CNAME') {
              const st1 = rc.chase;
              s += node(x0, 50, 300, 'shop.example.com', 'asked for A', 'acc');
              s += arrow(x0 + 150, 96, x0 + 150, 136, 'CNAME', st1 >= 1);
              s += node(x0, 140, 300, 'shop.cdn.example.net', st1 >= 1 ? 'restart lookup with the new name' : '', st1 >= 1 ? 'soft' : 'ghost');
              s += arrow(x0 + 150, 186, x0 + 150, 226, 'A', st1 >= 2);
              s += node(x0, 230, 300, st1 >= 2 ? '198.51.100.7' : '?', st1 >= 2 ? 'the CDN picks an edge near you' : '', st1 >= 2 ? 'full' : 'ghost');
              s += T(x0, 310, 'The CNAME lets the CDN change its IPs (TTL 60)', 'nk-s', 'start') + T(x0, 326, 'without example.com editing its zone.', 'nk-s', 'start');
            } else if (t === 'MX') {
              const target = rc.mxDown ? 2 : 1;
              s += node(x0, 50, 300, 'alice@example.com', 'a mail server looks up MX', 'acc');
              s += `<g data-id="mx1">` + node(x0, 150, 140, 'mx1 · pref 10', rc.mxDown ? 'DOWN (click)' : 'click to break', rc.mxDown ? 'bad' : target === 1 && f > 0.5 ? 'on' : '') + '</g>';
              s += node(x0 + 160, 150, 140, 'mx2 · pref 20', 'backup', target === 2 && f > 0.5 ? 'on' : '');
              s += arrow(x0 + 120, 96, x0 + 70, 146, '', target === 1) + arrow(x0 + 180, 96, x0 + 230, 146, '', target === 2);
              const ex = target === 1 ? x0 + 70 : x0 + 230, ey = 96 + 50 * ease(f);
              if (f < 1) s += `<text x="${(x0 + 150) + (ex - x0 - 150) * ease(f)}" y="${ey}" text-anchor="middle" style="font-size:20px">✉</text>`;
              if (rc.mxDown) s += T(x0 + 70, 222, '✗ no answer', 'nk-s', 'middle', 'style="fill:var(--bad)"');
              s += T(x0, 250, 'Lowest preference number is tried first;', 'nk-s', 'start') + T(x0, 266, 'senders fall back to the next one.', 'nk-s', 'start');
            } else if (t === 'NS') {
              s += node(x0, 50, 300, '.com servers', 'hold the delegation', '');
              s += arrow(x0 + 150, 96, x0 + 150, 136, 'NS (referral)', f > 0.3);
              s += node(x0, 140, 145, 'ns1.example.com', 'needs glue A', f > 0.3 ? 'soft' : '');
              s += node(x0 + 155, 140, 145, 'ns2.provider…', 'other network', f > 0.3 ? 'soft' : '');
              s += T(x0, 214, 'ns1 is inside example.com, so .com must also', 'nk-s', 'start') + T(x0, 230, 'send its address ("glue"), or nobody could find it.', 'nk-s', 'start');
              s += T(x0, 256, 'Two or more servers on different networks:', 'nk-s', 'start') + T(x0, 272, 'one failure must not take the name offline.', 'nk-s', 'start');
            } else {
              s += node(x0, 50, 300, 'a receiving mail server', 'got mail "from" example.com', 'acc');
              s += arrow(x0 + 150, 96, x0 + 150, 136, 'TXT lookups', f > 0.3);
              s += node(x0, 140, 300, 'v=spf1 mx -all', 'only our MX hosts may send', f > 0.3 ? 'soft' : '');
              s += node(x0, 196, 300, 'v=DMARC1; p=reject', 'reject mail that fails checks', f > 0.5 ? 'soft' : '');
              s += T(x0, 270, 'TXT also proves you own a domain: a service', 'nk-s', 'start') + T(x0, 286, 'asks you to publish a random token, then checks.', 'nk-s', 'start');
            }
            api.svg(SVG(W, 400, s));
          };
          anim(api, now => draw(now));
          let tm = null;
          const o = over(api, Object.keys(RT).map(k => `<button class="sbtn ${rc.t === k ? 'pri' : ''}" data-t="${k}">${k}</button>`).join(''));
          onBtn(o, b => {
            rc.t = b.dataset.t; t0 = performance.now(); o.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('pri', x === b));
            clearTimeout(tm); rc.chase = 0;
            if (rc.t === 'CNAME') { tm = setTimeout(() => { rc.chase = 1; tm = setTimeout(() => { rc.chase = 2; api.refresh(); }, 900); api.refresh(); }, 600); }
            api.refresh();
          });
          onId(api, id => { if (id === 'mx1') { rc.mxDown = !rc.mxDown; t0 = performance.now(); api.refresh(); if (rc.mxDown) api.toast('mx1 is down: mail goes to mx2'); } });
          api.onLeave(() => clearTimeout(tm));
        },
        code: st => { const r = RT[st.rec.t]; let lines = r.dig.slice(); if (st.rec.t === 'CNAME' && st.rec.chase < 2) lines = lines.slice(0, 1 + st.rec.chase); return code('dig, answers only', lines, [lines.length - 1], 'dig'); },
        panel: st => ({ title: 'Record anatomy', rows: [{ k: 'Name', v: st.rec.t === 'CNAME' ? 'shop.example.com.' : st.rec.t === 'A' || st.rec.t === 'AAAA' ? 'www.example.com.' : 'example.com.' }, { k: 'TTL', sub: 'seconds to cache', v: '3600' }, { k: 'Class', v: 'IN' }, { k: 'Type', v: st.rec.t, hl: true }, { k: 'Data', v: { A: '192.0.2.10', AAAA: '2001:db8::10', CNAME: 'shop.cdn.example.net.', MX: '10 mx1.example.com.', NS: 'ns1.example.com.', TXT: '"v=spf1 mx -all"' }[st.rec.t] }], foot: 'Also common: <b>SOA</b> (zone serial and timers), <b>PTR</b> (reverse lookup, IP → name), <b>SRV</b> and <b>CAA</b> (which CAs may issue certificates).' }),
      },
      // 4 ─────────────────────────────
      {
        title: 'Caching and TTLs', tag: 'Play',
        body: `<p>Resolvers <b>cache</b> every record they learn, for as many seconds as its <b>TTL</b> says. Most lookups are answered from cache in under a millisecond. When an answer expires, the resolver still remembers the <b>NS</b> records higher up, so it can skip straight to the authoritative server.</p>
               <p>Ask, then drag the clock forward and ask again.</p>`,
        note: ['Ops trick', 'Moving a site to a new IP? Lower the TTL to 60 s a day <b>before</b>, so old answers drain out of caches worldwide quickly; raise it again afterwards.'],
        scene(api) {
          const st = api.st, ck = st.ck;
          const draw = () => {
            let s = T(20, 22, `RESOLVER CACHE at t = ${fmtT(ck.t)}`, 'nk-s', 'start');
            const rows = [['.', 'NS', 'a.root-servers.net. (root hints)', ROOTNS, -1]].concat(ck.ents.map(e => [e.n, e.t, e.v, e.ttl, e.at]));
            rows.forEach(([n, t, v, ttl, at], i) => {
              const y = 32 + i * 40, rem = at < 0 ? ttl : at + ttl - ck.t, live = rem > 0, fr = clamp(rem / ttl, 0, 1);
              s += R(16, y, 658, 34, live ? '' : 'badsoft', 8);
              s += T(28, y + 15, esc(n), 'nk-m', 'start') + T(28, y + 29, t + '  ' + esc(v), 'nk-s', 'start');
              s += R(420, y + 10, 160, 14, 'alt', 7) + (live ? R(420, y + 10, 160 * fr, 14, fr < 0.2 ? 'hot' : 'full', 7) : '');
              s += T(664, y + 22, live ? fmtT(Math.round(rem)) + ' left' : 'EXPIRED', 'nk-m', 'end', live ? '' : 'style="fill:var(--bad)"');
            });
            // last query result
            const y1 = 32 + Math.max(rows.length, 5) * 40 + 10, la = ck.last;
            s += R(16, y1, 658, 86, 'alt', 10);
            if (!la) s += T(345, y1 + 48, 'Cache is cold. Ask for something.', 'nk-m');
            else {
              const q = QS[la.q];
              s += T(30, y1 + 22, `${q[0]} ${q[1]}?  →  ${la.hit ? 'CACHE HIT: answered in 0 ms, no packets sent' : 'MISS: ' + la.hops.length + ' upstream ' + (la.hops.length > 1 ? 'queries' : 'query')}`, 'nk-b', 'start', la.hit ? 'style="fill:#3fa34d;font-size:13px"' : 'style="font-size:13px"');
              const chain = ['resolver'].concat(la.hops.map(h => h === 'root' ? 'root' : h === 'com' ? '.com' : 'authoritative'));
              chain.forEach((c, i) => { const x = 30 + i * 150; s += R(x, y1 + 38, 130, 34, i === 0 ? 'acc' : 'on', 8) + T(x + 65, y1 + 60, c, 'nk-m'); if (i) s += L(x - 20, y1 + 55, x - 2, y1 + 55, 'acc', 'marker-end="url(#nk-ara)"'); });
              if (la.hit) s += T(190, y1 + 60, `answer sent with TTL ${Math.round(la.rem)} (the time left)`, 'nk-s', 'start');
            }
            api.svg(SVG(W, Math.max(470, y1 + 100), s));
          };
          const o = over(api, slider('dn-ck', 'clock', 0, 7200, ck.t, 10, fmtT(ck.t)) + `<button class="sbtn pri" data-q="www">www A?</button><button class="sbtn" data-q="mx">MX?</button><button class="sbtn" data-q="nope">nope.example.com?</button><button class="sbtn" data-a="ttl">www TTL: ${ck.wttl}s</button><button class="sbtn" data-a="flush">Flush</button>`);
          const sl = o.querySelector('#dn-ck');
          sl.addEventListener('input', () => { ck.t = +sl.value; o.querySelector('#dn-ck-v').textContent = fmtT(ck.t); draw(); api.refresh(); });
          onBtn(o, b => {
            if (b.dataset.q) { cacheAsk(ck, b.dataset.q); if (ck.last.hit) api.toast('Cache hit: 0 ms'); }
            if (b.dataset.a === 'ttl') { ck.wttl = ck.wttl === 300 ? 60 : ck.wttl === 60 ? 3600 : 300; b.textContent = 'www TTL: ' + ck.wttl + 's'; }
            if (b.dataset.a === 'flush') { Object.assign(ck, { ents: [], hits: 0, miss: 0, up: 0, last: null }); }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => { const ck = st.ck, la = ck.last; if (!la) return code('Watching the TTL count down', ['$ dig www.example.com +noall +answer +stats', ';; (ask something first)'], [], 'dig'); const q = QS[la.q]; const ans = q[2] === 'NXDOMAIN' ? [';; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN', 'example.com.  ' + Math.round(la.rem) + ' IN SOA ns1.example.com. … (negative answer, cached)'] : [`${q[0].padEnd(18)} ${String(Math.round(la.rem)).padEnd(5)} IN ${q[1]} ${q[2]}`]; return code('Watching the TTL count down', [`$ dig ${q[0].replace(/\.$/, '')} ${q[1]} +noall +answer +stats`, ...ans, `;; Query time: ${la.hit ? 0 : la.hops.map(h => h === 'root' ? 14 : h === 'com' ? 22 : 48).reduce((a, b) => a + b, 0)} msec`], [1], 'dig'); },
        panel: st => { const ck = st.ck; return { title: 'Resolver stats', rows: [{ k: 'Cache hits', v: ck.hits, hl: true }, { k: 'Misses', v: ck.miss }, { k: 'Upstream queries', v: ck.up }, { k: 'Hit rate', v: ck.hits + ck.miss ? Math.round(100 * ck.hits / (ck.hits + ck.miss)) + '%' : '–' }], foot: 'Failures are cached too: an <b>NXDOMAIN</b> ("no such name") is remembered for the negative TTL from the zone\'s SOA record (RFC 2308).' }; },
      },
      // 5 ─────────────────────────────
      {
        title: 'Inside a DNS message', tag: 'Play',
        body: `<p>A query is tiny: a <b>12-byte header</b>, then the question, usually in one <b>UDP</b> packet to port 53. Names travel as <b>length-prefixed labels</b>, not dotted text. The 16-bit <b>ID</b> is the only thing tying a reply to its query, which once made forging replies easy.</p>
               <p>Edit the name, flip flags, click a field. Then play attacker.</p>`,
        note: ['Kaminsky, 2008', 'Dan Kaminsky showed attackers could race forged replies for random names until one ID matched, poisoning a whole domain. The fix rolled out everywhere: <b>random source ports</b>, adding ~16 bits of guessing.'],
        scene(api) {
          const st = api.st, pk = st.pk;
          const draw = () => {
            const g = wire(pk), bytes = [];
            g.forEach(([bs, fld, lab], gi) => bs.forEach((v, j) => bytes.push({ v, fld, gi, first: j === 0, lab, n: bs.length })));
            const cw = 38, x0 = 21, y0 = 112, per = 17;
            const tot = 20 + 8 + bytes.length, sc = 640 / Math.max(tot, 80);
            let s = T(20, 22, 'ONE PACKET', 'nk-s', 'start');
            s += R(20, 30, 20 * sc, 34, 'grey', 6) + T(20 + 10 * sc, 52, 'IP 20', 'nk-w', 'middle', 'style="font-size:11px"');
            s += R(20 + 20 * sc + 2, 30, 8 * sc, 34, 'dark', 6) + T(20 + 24 * sc + 2, 52, 'UDP 8', 'nk-w', 'middle', 'style="font-size:10px"');
            s += R(20 + 28 * sc + 4, 30, bytes.length * sc, 34, 'soft', 6) + T(20 + (28 + bytes.length / 2) * sc + 4, 52, `DNS message: ${bytes.length} bytes`, 'nk-m', 'middle', 'style="font-size:11.5px"');
            s += T(20, 82, 'src port 51320 (random) → dst port 53 · the DNS bytes, one by one (hex):', 'nk-s', 'start');
            const COL = { id: 'hot', flags: 'full', cnt: 'grey', len: 'dark', lab: 'soft', qt: 'acc', edns: 'on' };
            bytes.forEach((b, i) => {
              const x = x0 + (i % per) * cw, y = y0 + Math.floor(i / per) * 48, sel = pk.sel === b.fld, c = COL[b.fld];
              s += `<g data-id="${b.fld}">` + R(x, y, cw - 3, 30, c + (sel ? '' : ''), 5, sel ? 'style="stroke:var(--ink);stroke-width:2.5"' : '') + T(x + (cw - 3) / 2, y + 19, b.v.toString(16).padStart(2, '0'), ['hot', 'full', 'grey', 'dark'].includes(c) ? 'nk-w' : 'nk-m', 'middle', 'style="font-size:11.5px"');
              if (b.fld === 'lab') s += T(x + (cw - 3) / 2, y + 42, esc(String.fromCharCode(b.v)), 'nk-s');
              if (b.fld === 'len') s += T(x + (cw - 3) / 2, y + 42, b.v ? '‹' + b.v + '›' : '‹0›', 'nk-s');
              s += '</g>';
            });
            const rowsN = Math.ceil(bytes.length / per), y1 = y0 + rowsN * 48 + 4;
            const [h, d] = FINFO[pk.sel];
            s += R(16, y1, 658, 50, 'alt', 10) + T(30, y1 + 21, h, 'nk-b', 'start', 'style="font-size:13px"') + T(30, y1 + 39, esc(d.length > 92 ? d.slice(0, 92) + '…' : d), 'nk-s', 'start', 'style="fill:var(--ink)"');
            // spoofing race
            const y2 = y1 + 64, space = 65536 * (pk.port ? 64512 : 1);
            s += T(20, y2, `ATTACKER: forge replies before the real one arrives · guess space ${pk.port ? '2¹⁶ IDs × ~64,500 ports' : '2¹⁶ IDs (fixed port 53)'}`, 'nk-s', 'start');
            s += R(16, y2 + 8, 658, 36, pk.won ? 'badsoft' : '', 8);
            const p = 1 - Math.pow(1 - 100 / space, pk.races);
            s += T(30, y2 + 31, `${fmt(pk.races)} races × 100 forged replies · ${pk.won ? 'POISONED after race ' + fmt(pk.won) : 'not poisoned yet'} · chance by now ${(p * 100).toPrecision(2)}%`, 'nk-m', 'start', pk.won ? 'style="fill:var(--bad)"' : '');
            api.svg(SVG(W, y2 + 60, s));
          };
          onId(api, id => { pk.sel = id; draw(); api.refresh(); });
          const o = over(api, `<input class="sinput" id="dn-pk" value="${esc(pk.name)}" spellcheck="false" style="width:190px;font-size:14px"><button class="sbtn" data-a="qt">type ${pk.qt}</button><button class="sbtn ${pk.rd ? 'pri' : ''}" data-a="rd">RD</button><button class="sbtn ${pk.edns ? 'pri' : ''}" data-a="edns">EDNS</button><button class="sbtn" data-a="race">Kaminsky: 1,000 races</button><button class="sbtn ${pk.port ? 'pri' : ''}" data-a="port">random port</button>`);
          const inp = o.querySelector('#dn-pk');
          inp.addEventListener('input', () => { const v = inp.value.trim().toLowerCase(); if (validName(v)) { pk.name = v; draw(); api.refresh(); } });
          const R1 = rng(7);
          onBtn(o, b => {
            const a = b.dataset.a;
            if (a === 'qt') { const ks = Object.keys(QT); pk.qt = ks[(ks.indexOf(pk.qt) + 1) % ks.length]; b.textContent = 'type ' + pk.qt; pk.sel = 'qt'; }
            if (a === 'rd') { pk.rd = !pk.rd; b.classList.toggle('pri', pk.rd); pk.sel = 'flags'; }
            if (a === 'edns') { pk.edns = !pk.edns; b.classList.toggle('pri', pk.edns); pk.sel = pk.edns ? 'edns' : 'cnt'; }
            if (a === 'port') { pk.port = !pk.port; b.classList.toggle('pri', pk.port); pk.races = 0; pk.won = 0; }
            if (a === 'race' && !pk.won) {
              const space = 65536 * (pk.port ? 64512 : 1);
              for (let r = 0; r < 1000 && !pk.won; r++) { pk.races++; pk.id = Math.floor(R1() * 65536); for (let k = 0; k < 100; k++) if (Math.floor(R1() * space) === 0) { pk.won = pk.races; break; } }
              pk.sel = 'id';
              if (pk.won) api.toast(`Poisoned! One forged reply guessed the ID in race ${fmt(pk.won)}`);
            } else if (a === 'race') { pk.races = 0; pk.won = 0; }
            draw(); api.refresh();
          });
          draw();
        },
        code: st => { const pk = st.pk, g = wire(pk), n = g.reduce((a, x) => a + x[0].length, 0); return code('Seeing it for real', ['$ dig ' + pk.name + ' ' + pk.qt + (pk.edns ? '' : ' +noedns') + (pk.rd ? '' : ' +norecurse'), `;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: ${pk.id}`, `;; flags: qr${pk.rd ? ' rd' : ''} ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: ${pk.edns ? 1 : 0}`, ...(pk.edns ? [';; OPT PSEUDOSECTION:', '; EDNS: version: 0, flags:; udp: 4096'] : []), `;; MSG SIZE  rcvd: ${n + 16 + (pk.qt === 'AAAA' ? 12 : 0)}`, '$ sudo tcpdump -ni any udp port 53', `IP 192.168.1.20.51320 > 192.168.1.1.53: ${pk.id}+ ${pk.qt}? ${pk.name}. (${n})`], [pk.sel === 'id' ? 1 : pk.sel === 'flags' ? 2 : pk.sel === 'edns' ? 4 : 6], 'dig'); },
        panel: st => { const pk = st.pk, n = wire(pk).reduce((a, x) => a + x[0].length, 0); return { title: 'Sizes', rows: [{ k: 'This query', v: n + ' bytes', hl: true }, { k: 'Classic UDP limit', v: '512 bytes' }, { k: 'With EDNS(0)', sub: 'advertised buffer', v: pk.edns ? '4096 bytes' : 'off' }, { k: 'Too big?', v: 'TC=1 → retry over TCP' }], foot: 'Big signed answers that don\'t fit come back with the <b>TC</b> (truncated) flag set; the resolver retries the same query over TCP port 53. Since DNS Flag Day 2020, resolvers advertise about 1232 bytes to avoid IP fragmentation.' }; },
      },
      // 6 ─────────────────────────────
      {
        title: 'Private DNS: DoT and DoH', tag: 'Play',
        body: `<p>Classic DNS travels in <b>plaintext</b>: anyone on the path (café Wi-Fi, your ISP) can read every name you look up, and an on-path attacker can answer first. <b>DNS over TLS</b> (DoT, port 853) and <b>DNS over HTTPS</b> (DoH, port 443) wrap the same messages in encryption to the resolver.</p>
               <p>Switch transports, then try forging a reply.</p>`,
        note: ['Not magic', 'The <b>resolver</b> still sees every query, so you are choosing whom to trust. The site\'s name can also leak in the TLS <b>SNI</b> of the connection that follows, unless Encrypted Client Hello (ECH) is used.'],
        scene(api) {
          const st = api.st, pv = st.pv; let t0 = performance.now();
          const MODE = {
            udp: { n: 'Do53: UDP port 53', see: ['A? clinic-appointments.example', '← 203.0.113.9'], port: 'UDP 53', forge: true },
            dot: { n: 'DoT: TLS on TCP port 853', see: ['TLS to 1.1.1.1:853', '"a DNS query, contents unreadable"', '(port 853 is easy to block)'], port: 'TCP 853 + TLS', forge: false },
            doh: { n: 'DoH: HTTPS on port 443', see: ['TLS to 1.1.1.1:443', '"looks like any web traffic"'], port: 'TCP 443 (or QUIC) + TLS', forge: false },
          };
          const draw = now => {
            const m = MODE[pv.mode], f = ((now - t0) / 1800) % 1;
            let s = '';
            const nodes = [[30, 'Laptop', 'your browser'], [205, 'Café Wi-Fi', 'shared, untrusted'], [380, 'ISP network', ''], [540, 'Resolver', '1.1.1.1']];
            const y = 70;
            s += L(150, y + 30, 540, y + 30, pv.mode === 'udp' ? 'live' : 'acc fat');
            nodes.forEach(([x, n, sub], i) => s += R(x, y, 120, 60, i === 3 ? 'acc' : i === 0 ? 'dark' : '', 10) + T(x + 60, y + 26, n, i === 0 ? 'nk-wb' : 'nk-b') + T(x + 60, y + 44, sub, i === 0 ? 'nk-w' : 'nk-s', 'middle', 'style="font-size:10.5px"'));
            // moving packet
            const px = 150 + 390 * f;
            s += pv.mode === 'udp' ? R(px - 46, y - 26, 92, 20, 'hot', 10) + T(px, y - 12, 'A? clinic-…', 'nk-w', 'middle', 'style="font-size:10.5px"') : R(px - 30, y - 26, 60, 20, 'full', 10) + T(px, y - 12, '🔒 ••••', 'nk-w', 'middle', 'style="font-size:10.5px"');
            // eavesdropper
            const ex = 205, ey = 180;
            s += L(265, 130, 265, ey, 'thin dash') + R(ex - 60, ey, 240, 34 + m.see.length * 20, pv.mode === 'udp' ? 'badsoft' : 'goodsoft', 10);
            s += T(ex + 60, ey + 22, '👁 what an eavesdropper sees', 'nk-b', 'middle', 'style="font-size:12.5px"');
            m.see.forEach((t, i) => s += T(ex + 60, ey + 44 + i * 20, esc(t), 'nk-m', 'middle', 'style="font-size:11.5px"'));
            // resolver sees
            s += L(600, 130, 600, ey, 'thin dash') + R(480, ey, 190, 74, 'alt', 10) + T(575, ey + 22, 'the resolver sees', 'nk-b', 'middle', 'style="font-size:12.5px"') + T(575, ey + 44, 'every name, always', 'nk-m', 'middle', 'style="font-size:11.5px"') + T(575, ey + 62, '(pick one you trust)', 'nk-s');
            // forge result
            const fy = 330;
            s += R(16, fy, 658, 70, pv.forge ? (pv.forge === 'ok' ? 'badsoft' : 'goodsoft') : 'alt', 10);
            if (!pv.forge) s += T(345, fy + 40, `Transport: ${m.port}. Press "Forge a reply" to attack from the Wi-Fi.`, 'nk-m');
            else if (pv.forge === 'ok') s += T(345, fy + 30, '✗ Forged answer accepted: clinic-appointments.example → 198.51.100.66', 'nk-b', 'middle', 'style="fill:var(--bad);font-size:13px"') + T(345, fy + 52, 'Plain UDP has no proof of who sent the reply; an on-path attacker sees the ID and port.', 'nk-s');
            else s += T(345, fy + 30, '✓ Forgery rejected', 'nk-b', 'middle', 'style="fill:#3fa34d;font-size:13px"') + T(345, fy + 52, 'The TLS session is authenticated with the resolver\'s certificate; injected bytes fail the MAC check.', 'nk-s');
            api.svg(SVG(W, 430, s));
          };
          anim(api, now => draw(now));
          const o = over(api, Object.entries({ udp: 'Plain UDP 53', dot: 'DoT', doh: 'DoH' }).map(([k, n]) => `<button class="sbtn ${pv.mode === k ? 'pri' : ''}" data-m="${k}">${n}</button>`).join('') + `<button class="sbtn" data-a="forge">😈 Forge a reply</button>`);
          onBtn(o, b => {
            if (b.dataset.m) { pv.mode = b.dataset.m; pv.forge = null; o.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('pri', x === b)); }
            if (b.dataset.a === 'forge') pv.forge = pv.mode === 'udp' ? 'ok' : 'no';
            t0 = performance.now(); api.refresh();
          });
        },
        code: st => code('Trying each transport', st.pv.mode === 'udp' ? ['$ dig @1.1.1.1 example.com', ';; SERVER: 1.1.1.1#53(1.1.1.1) (UDP)', '$ sudo tcpdump -ni wlan0 port 53 -A', '… A? example.com.   # readable by anyone on the path'] : st.pv.mode === 'dot' ? ['$ kdig -d @1.1.1.1 +tls-ca +tls-host=one.one.one.one example.com', ';; DEBUG: TLS, peer certificate: CN=cloudflare-dns.com', ';; SERVER: 1.1.1.1@853(TCP)', '# systemd-resolved: DNSOverTLS=yes in resolved.conf'] : ['$ curl -s -H "accept: application/dns-json" \\', '   "https://cloudflare-dns.com/dns-query?name=example.com&type=A"', '{"Status":0,"Answer":[{"name":"example.com","type":1,"TTL":…}]}', '# browsers call this "Secure DNS"; wire format: RFC 8484'], [st.pv.mode === 'udp' ? 3 : 2], 'sh'),
        panel: st => ({ title: 'Transport', rows: [{ k: 'Plain DNS', sub: 'RFC 1035, 1987', v: 'UDP/TCP 53', hl: st.pv.mode === 'udp' }, { k: 'DoT', sub: 'RFC 7858, 2016', v: 'TCP 853', hl: st.pv.mode === 'dot' }, { k: 'DoH', sub: 'RFC 8484, 2018', v: 'HTTPS 443', hl: st.pv.mode === 'doh' }, { k: 'DoQ', sub: 'RFC 9250, 2022', v: 'QUIC 853' }], foot: 'Encryption protects the hop from you to your resolver. The resolver\'s own queries to root, TLD and authoritative servers are mostly still plaintext.' }),
      },
      // 7 ─────────────────────────────
      {
        title: 'DNSSEC: a chain of signatures', tag: 'Deep dive',
        body: `<p>DoH hides the question; <b>DNSSEC</b> proves the <b>answer</b> is genuine, no matter who relayed it. Each zone signs its records (<b>RRSIG</b>) with its key (<b>DNSKEY</b>). The parent publishes a hash of the child's key (<b>DS</b>). A validating resolver follows hashes and signatures down from one key it already trusts: the <b>root</b>'s.</p>
               <p>Validate, then tamper.</p>`,
        note: ['Real key', 'The root\'s key-signing key since 2018 is "KSK-2017", key tag <b>20326</b>, built into resolvers as the trust anchor. A failed check returns <b>SERVFAIL</b>, so a forged answer never reaches you.'],
        scene(api) {
          const st = api.st, sec = st.sec; let tm = null;
          const draw = () => {
            const { steps, aRec } = chain(sec), n = sec.n;
            const failAt = steps.findIndex((x, i) => i < n && !x.ok);
            let s = '';
            const Z = [['. (root zone)', 'DNSKEY tag 20326', 'DS for com.'], ['com.', 'DNSKEY tag 19718', 'DS for example.com.'], ['example.com.', sec.badKey ? 'DNSKEY (attacker\'s!)' : 'DNSKEY tag 370', aRec + (sec.tamper ? '  ← changed!' : '')]];
            Z.forEach(([zn, key, rec], i) => {
              const y = 20 + i * 128;
              s += R(16, y, 330, 110, 'alt', 12) + T(30, y + 22, zn, 'nk-b', 'start');
              s += R(30, y + 34, 140, 30, i === 2 && sec.badKey ? 'bad' : 'dark', 7) + T(100, y + 54, '🔑 ' + key.replace('DNSKEY ', ''), 'nk-w', 'middle', 'style="font-size:10.5px"');
              s += R(186, y + 34, 146, 30, i === 2 && sec.tamper ? 'bad' : 'soft', 7) + T(259, y + 54, esc(rec.replace('  ← changed!', '')), i === 2 && sec.tamper ? 'nk-w' : 'nk-m', 'middle', 'style="font-size:10.5px"');
              s += T(259, y + 84, i < 2 ? '+ RRSIG over DS' : '+ RRSIG over A', 'nk-s') + T(100, y + 84, i === 0 ? '= trust anchor' : 'signs its zone', 'nk-s');
              if (i < 2) s += P(`M332,${y + 49} H354 V${y + 119} H100 V${y + 160}`, 'acc dash', 'marker-end="url(#nk-ara)"') + T(230, y + 115, 'DS = hash of the child key below', 'nk-s', 'middle', 'style="fill:var(--accent);font-size:10px"');
            });
            // checklist
            s += T(372, 30, 'VALIDATING RESOLVER', 'nk-s', 'start');
            steps.forEach((x, i) => {
              const y = 42 + i * 52, done = i < n, bad = done && !x.ok, cut = failAt >= 0 && i > failAt;
              s += R(368, y, 308, 44, bad ? 'badsoft' : done && !cut ? 'goodsoft' : '', 8, cut ? 'opacity="0.4"' : '');
              s += T(380, y + 19, (done && !cut ? (x.ok ? '✓ ' : '✗ ') : (i + 1) + '. ') + esc(x.t), 'nk-m', 'start', 'style="font-size:11.5px"' + (cut ? ' opacity="0.4"' : ''));
              s += T(380, y + 36, esc(x.d), 'nk-s', 'start', 'style="font-size:10px"' + (cut ? ' opacity="0.4"' : ''));
            });
            const y3 = 42 + 6 * 52 + 4, fin = n >= 6 || failAt >= 0;
            s += R(366, y3, 308, 40, !fin ? 'alt' : failAt >= 0 ? 'bad' : 'good', 10) + T(520, y3 + 25, !fin ? 'press Validate' : failAt >= 0 ? 'SERVFAIL: answer dropped' : 'secure: AD flag set', fin ? 'nk-wb' : 'nk-m', 'middle', 'style="font-size:13px"');
            api.svg(SVG(W, 420, s));
          };
          const run = () => { clearInterval(tm); sec.n = 0; draw(); api.refresh(); tm = setInterval(() => { const { steps } = chain(sec); sec.n++; const failed = steps.slice(0, sec.n).some(x => !x.ok); draw(); api.refresh(); if (sec.n >= 6 || failed) { clearInterval(tm); api.toast(failed ? 'Chain broken: SERVFAIL' : 'Every link verified: authentic answer'); } }, 520); };
          const o = over(api, `<button class="sbtn pri" data-a="v">Validate ▶</button><button class="sbtn ${sec.tamper ? 'pri' : ''}" data-a="t">😈 Change the A record</button><button class="sbtn ${sec.badKey ? 'pri' : ''}" data-a="k">😈 Swap in my own key</button><button class="sbtn" data-a="r">Reset</button>`);
          onBtn(o, b => {
            const a = b.dataset.a;
            if (a === 'v') return run();
            if (a === 't') { sec.tamper = !sec.tamper; b.classList.toggle('pri', sec.tamper); }
            if (a === 'k') { sec.badKey = !sec.badKey; b.classList.toggle('pri', sec.badKey); }
            if (a === 'r') { sec.tamper = sec.badKey = false; o.querySelectorAll('[data-a=t],[data-a=k]').forEach(x => x.classList.remove('pri')); }
            clearInterval(tm); sec.n = 0; draw(); api.refresh();
          });
          api.onLeave(() => clearInterval(tm));
          draw();
        },
        code: st => { const bad = st.sec.tamper || st.sec.badKey; return code('delv: a validating lookup', bad ? ['$ delv www.example.com', ';; validating www.example.com/A: no valid signature found', ';; resolution failed: SERVFAIL', '$ dig www.example.com', ';; ->>HEADER<<- opcode: QUERY, status: SERVFAIL', '$ dig www.example.com +cd    # checking disabled: see the bad data', `www.example.com. 3600 IN A ${st.sec.tamper ? '6.6.6.6' : '93.184.216.34'}`] : ['$ delv www.example.com', '; fully validated', 'www.example.com. 3600 IN A 93.184.216.34', 'www.example.com. 3600 IN RRSIG A 13 3 3600 (', '                 20261219000000 20261128000000 370 example.com.', '                 …base64 ECDSA signature… )', '$ dig www.example.com +dnssec | grep flags', ';; flags: qr rd ra ad;   # ad = authenticated data'], bad ? [2] : [1], 'dig'); },
        panel: st => ({ title: 'DNSSEC records', rows: [{ k: 'DNSKEY', sub: 'zone\'s public key', v: 'key' }, { k: 'RRSIG', sub: 'signature over a record set', v: 'sig' }, { k: 'DS', sub: 'hash of child\'s key, in parent', v: 'link' }, { k: 'NSEC / NSEC3', sub: 'signed proof a name doesn\'t exist', v: 'deny' }], foot: 'Hashes and signatures here are a toy 32-bit hash. Real DNSSEC uses SHA-256 digests and ECDSA P-256 (algorithm 13) or RSA signatures. Algorithm 13 signatures fit easily in UDP.' }),
      },
      // 8 ─────────────────────────────
      {
        title: 'Quick check', tag: 'Recap',
        body: `<p>Names form a tree of delegated zones; resolvers walk it from the root, cache everything for its TTL, and send tiny UDP messages that DoT/DoH can hide and DNSSEC can prove. Click a slab to recall it. Next: once you have an IP address, how do packets <b>find their way</b> there?</p>`,
        quiz: [
          { q: 'A resolver has <code>www.example.com A</code> expired but <code>example.com NS</code> still cached. Who does it ask?', o: ['A root server', 'The .com TLD servers', 'example.com\'s authoritative server directly', 'Nobody: it serves the stale answer'], a: 2, why: 'Cached NS records let it skip the root and TLD, straight to the authoritative server.' },
          { q: 'What does a CNAME record do?', o: ['Gives a name its IPv6 address', 'Says the name is an alias: restart the lookup with another name', 'Lists the mail servers', 'Delegates a zone to new servers'], a: 1, why: 'CNAME = canonical name. The resolver follows it and looks up the target.' },
          { q: 'You turn on DNS over HTTPS. Who can still see which names you look up?', o: ['The café Wi-Fi operator', 'Your ISP, by reading packets', 'The DoH resolver you chose', 'Nobody at all'], a: 2, why: 'DoH encrypts the hop to the resolver, but the resolver itself must read your query to answer it.' },
        ],
        scene(api) { recap(api, [['sec', 'SECURE', 'DoT/DoH hide queries; DNSSEC proves answers'], ['wire', 'WIRE', '12-byte header, UDP 53, random ID + port'], ['ttl', 'CACHE', 'kept for TTL seconds; NXDOMAIN too'], ['rr', 'RECORDS', 'A, AAAA, CNAME, MX, NS, TXT'], ['iter', 'RESOLVE', 'stub → resolver → root → TLD → authoritative'], ['tree', 'NAMES', 'labels right to left; zones delegated by NS']]); },
        panel: () => ({ title: 'You learned', rows: [{ k: 'Zones', sub: 'delegated with NS', v: 'tree' }, { k: 'Recursive resolver', sub: 'follows referrals', v: 'iterate' }, { k: 'Records', sub: 'name TTL IN type data', v: 'RR' }, { k: 'TTL', sub: 'cache lifetime', v: 'seconds' }, { k: 'DoT / DoH', sub: 'encrypt to resolver', v: '853 / 443' }, { k: 'DNSSEC', sub: 'DS → DNSKEY → RRSIG', v: 'proof' }] }),
      },
    ],
  });
})();
