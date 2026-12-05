// The Machine Inside: course engine
(function () {
  const UNITS = [
    { t: 'Information', l: [['bits', 'Bits & Switches'], ['text', 'Text & Pictures'], ['numbers', 'Negative Numbers & Hex']] },
    { t: 'Logic', l: [['transistors', 'Transistors'], ['gates', 'Logic Gates'], ['adders', 'Building an Adder'], ['latches', 'Remembering a Bit'], ['clock', 'The Clock']] },
    { t: 'The CPU', l: [['alu', 'Registers & the ALU'], ['fetch', 'Fetch, Decode, Execute'], ['assembly', 'Machine Code'], ['branches', 'Jumps & Loops']] },
    { t: 'Memory', l: [['ram', 'RAM & Addresses'], ['cache', 'Caches'], ['vm', 'Virtual Memory'], ['storage', 'SSDs & Disks']] },
    { t: 'Input & Output', l: [['bus', 'Buses'], ['interrupts', 'Interrupts'], ['display', 'Pixels on a Screen']] },
    { t: 'Software', l: [['os', 'The Operating System'], ['scheduling', 'Scheduling'], ['compilers', 'From Code to Machine']] },
    { t: 'The Big Picture', l: [['gpu', 'GPUs'], ['network', 'Networking'], ['keypress', 'One Keypress, End to End']] },
  ];
  const $ = s => document.querySelector(s);
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('tmi:' + k)) ?? d; } catch { return d; } },
    set(k, v) { localStorage.setItem('tmi:' + k, JSON.stringify(v)); },
  };
  const ALL = UNITS.flatMap((u, ui) => u.l.map(([id, t], li) => ({ id, t, ui, li, n: u.l.length })));
  const Course = window.Course = { lessons: {}, register(L) { this.lessons[L.id] = L; } };
  let cur = null, leave = [];
  const openUnits = new Set();

  // ---------- theme ----------
  const th = store.get('theme', null);
  if (th) document.documentElement.dataset.theme = th;
  window.toggleTheme = () => {
    const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = n; store.set('theme', n);
  };

  // ---------- sidebar ----------
  function renderSidebar() {
    const done = store.get('done', []);
    let h = `<h4><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>Course <small>${ALL.length} lessons</small></h4>`;
    UNITS.forEach((u, ui) => {
      const c = u.l.filter(([id]) => done.includes(id)).length;
      h += `<div class="unit ${openUnits.has(ui) ? 'open' : ''}" data-u="${ui}"><button><span class="chev">▶</span><span class="fold">▰</span>${String(ui + 1).padStart(2, '0')}. ${u.t}<span class="ct">${c}/${u.l.length}</span></button><ul>`;
      u.l.forEach(([id, t]) => {
        h += Course.lessons[id]
          ? `<li><a href="#/${id}" class="${cur && cur.L.id === id ? 'act' : ''} ${done.includes(id) ? 'done' : ''}"><span class="ic">${done.includes(id) ? '✓' : '◇'}</span>${t}</a></li>`
          : `<li><span><span class="ic">◇</span>${t}<em>soon</em></span></li>`;
      });
      h += `</ul></div>`;
    });
    $('#tree').innerHTML = h;
    $('#progN').textContent = `${done.length} / ${ALL.length}`;
    $('#progBar').style.width = (done.length / ALL.length * 100) + '%';
    $('#xp').textContent = store.get('xp', 0);
  }
  $('#tree').addEventListener('click', e => {
    const b = e.target.closest('.unit>button'); if (!b) { if (e.target.closest('a')) document.body.classList.remove('menu'); return; }
    const ui = +b.parentElement.dataset.u; openUnits.has(ui) ? openUnits.delete(ui) : openUnits.add(ui); renderSidebar();
  });

  // ---------- toast ----------
  function toast(html) {
    const t = $('#toast'), ov = $('#overlay');
    t.classList.toggle('up', ov.classList.contains('bottom') && ov.children.length > 0);
    t.innerHTML = html; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1900);
  }

  // ---------- lesson ----------
  function open(id, step) {
    const L = Course.lessons[id] || Course.lessons[ALL.find(x => Course.lessons[x.id]).id];
    const meta = ALL.find(x => x.id === L.id);
    if (!cur || cur.L !== L) {
      cur = { L, meta, st: L.state ? L.state() : {}, i: -1, tasks: new Set(store.get('tasks:' + L.id, [])) };
      openUnits.add(meta.ui);
      $('#lt').textContent = meta.t;
      $('#lmeta').innerHTML = `<span class="n">${String(meta.ui + 1).padStart(2, '0')}</span>${UNITS[meta.ui].t}<small>Lesson ${meta.li + 1} of ${meta.n}</small>`;
      document.title = meta.t + ' · The Machine Inside';
      renderSidebar();
    }
    go(Math.max(0, Math.min(L.steps.length - 1, step || 0)));
  }

  const api = {
    get st() { return cur.st; },
    get stage() { return $('#stage'); },
    svg(html) { $('#stage').innerHTML = html; },
    overlay(html, pos = 'top') { const o = $('#overlay'); o.className = 'overlay ' + pos; o.innerHTML = html; return o; },
    refresh() { renderSide(); },
    onLeave(fn) { leave.push(fn); },
    toast,
    check(id) {
      if (cur.tasks.has(id)) return;
      cur.tasks.add(id); store.set('tasks:' + cur.L.id, [...cur.tasks]);
      store.set('xp', store.get('xp', 0) + 10); $('#xp').textContent = store.get('xp', 0);
      const t = cur.L.steps[cur.i].tasks?.find(x => x[0] === id);
      toast(`✓ ${t ? t[1] : 'Done'} <b>+10 XP</b>`);
      renderTasks(true);
      const allTasks = cur.L.steps.flatMap(s => (s.tasks || []).map(x => x[0]));
      if (allTasks.every(x => cur.tasks.has(x))) markDone();
    },
  };
  function markDone() {
    const d = store.get('done', []);
    if (!d.includes(cur.L.id)) { d.push(cur.L.id); store.set('done', d); setTimeout(() => toast('🏅 Lesson complete!'), 2000); renderSidebar(); }
  }

  function go(i) {
    const L = cur.L; if (i === cur.i) return;
    leave.forEach(f => f()); leave = [];
    cur.i = i;
    history.replaceState(null, '', `#/${L.id}/${i + 1}`);
    // fresh stage + overlay nodes so listeners from the previous step are dropped
    ['#stage', '#overlay'].forEach(s => { const o = $(s), n = o.cloneNode(false); n.innerHTML = ''; n.className = s === '#overlay' ? 'overlay' : ''; o.replaceWith(n); });
    const S = L.steps[i];
    S.scene(api);
    renderCard(); renderSide(); renderStepper();
  }

  function renderCard() {
    const L = cur.L, S = L.steps[cur.i], n = L.steps.length;
    const nextL = ALL[ALL.findIndex(x => x.id === L.id) + 1];
    const nextLabel = cur.i < n - 1 ? 'Next: ' + L.steps[cur.i + 1].title : (nextL && Course.lessons[nextL.id] ? 'Next lesson: ' + nextL.t : 'More lessons soon');
    $('#card').innerHTML = `
      <div class="hd"><span>Step ${cur.i + 1} / ${n}</span><span class="tagp ${S.tag === 'STORY' ? 'story' : ''}">${S.tag || 'Concept'}</span></div>
      <h2>${S.title}</h2>${S.body || ''}
      ${S.note ? `<div class="note"><span class="ni">💡</span><div><span class="nl">${S.note[0]}</span>${S.note[1]}</div></div>` : ''}
      <ul class="tasks" id="tasks"></ul>
      ${S.quiz ? '<div class="quiz" id="quiz"></div>' : ''}
      <div class="navbtns"><button id="bk" ${cur.i === 0 ? 'disabled' : ''}>← Back</button>
      <button class="nx" id="nx" ${cur.i === n - 1 && !(nextL && Course.lessons[nextL.id]) ? 'disabled' : ''}><span>${nextLabel}</span><span>→</span></button></div>`;
    $('#bk').onclick = () => go(cur.i - 1);
    $('#nx').onclick = () => cur.i < n - 1 ? go(cur.i + 1) : (location.hash = '#/' + nextL.id);
    renderTasks(false);
    if (S.quiz) renderQuiz(S);
  }
  function renderTasks(anim) {
    const S = cur.L.steps[cur.i], el = $('#tasks'); if (!el) return;
    if (!S.tasks) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="tt">Try it</div>' + S.tasks.map(([id, t]) =>
      `<li class="${cur.tasks.has(id) ? 'ok' : ''} ${anim && cur.tasks.has(id) ? 'pop' : ''}"><span class="cb">${cur.tasks.has(id) ? '✓' : ''}</span>${t}</li>`).join('');
  }
  function renderQuiz(S) {
    const q = $('#quiz'); let got = 0;
    q.innerHTML = S.quiz.map((x, qi) => `<div class="qq">${qi + 1}. ${x.q}</div>` + x.o.map((o, oi) => `<button class="op" data-q="${qi}" data-o="${oi}">${o}</button>`).join('') + `<div class="why" id="why${qi}"></div>`).join('');
    const solved = new Set();
    q.onclick = e => {
      const b = e.target.closest('.op'); if (!b) return;
      const qi = +b.dataset.q, x = S.quiz[qi]; if (solved.has(qi)) return;
      if (+b.dataset.o === x.a) {
        b.classList.add('right'); solved.add(qi); $('#why' + qi).textContent = x.why || '';
        if (solved.size === S.quiz.length) api.check('quiz');
      } else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); }
    };
  }

  function renderSide() {
    const S = cur.L.steps[cur.i], st = cur.st;
    const code = S.code ? S.code(st) : null, panel = S.panel ? S.panel(st) : null;
    $('#code').style.display = code ? '' : 'none';
    if (code) {
      $('#codeT').textContent = code.title || 'Under the hood';
      $('#codeB').innerHTML = code.lines.map((l, k) => `<div class="${(code.hl || []).includes(k) ? 'hl' : ''} ${(code.dim || []).includes(k) ? 'dim' : ''}"><i>${k + 1}</i>${l || ' '}</div>`).join('');
    }
    $('#panel').style.display = panel ? '' : 'none';
    if (panel) $('#panel').innerHTML = `<h3>${panel.title}</h3>` + (panel.rows || []).map(r =>
      `<div class="pr ${r.hl ? 'hl' : ''}"><span>${r.k}</span>${r.sub ? `<span class="sub">${r.sub}</span>` : ''}<span class="v">${r.v}</span></div>`).join('') + (panel.foot ? `<div class="foot">${panel.foot}</div>` : '');
  }

  function renderStepper() {
    const L = cur.L;
    $('#steps').innerHTML = L.steps.map((s, k) => `<div class="st ${k < cur.i ? 'past' : k === cur.i ? 'cur' : ''}" data-k="${k}"><span class="dot">${k + 1}</span><span class="lb">${s.title}</span></div>`).join('');
    $('#stepN').textContent = `Step ${cur.i + 1} of ${L.steps.length}`;
    const c = $('#steps .cur'); if (c) $('#steps').scrollLeft = c.offsetLeft - $('#steps').clientWidth / 2 + c.clientWidth / 2;
  }
  $('#steps').addEventListener('click', e => { const s = e.target.closest('.st'); if (s) go(+s.dataset.k); });
  $('#pv').onclick = () => cur.i > 0 && go(cur.i - 1);
  $('#nv').onclick = () => cur.i < cur.L.steps.length - 1 && go(cur.i + 1);
  addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') $('#nv').click();
    if (e.key === 'ArrowLeft') $('#pv').click();
  });
  $('#menuBtn').onclick = () => document.body.classList.toggle('menu');

  function route() {
    const [, id, s] = location.hash.match(/^#\/([\w-]+)(?:\/(\d+))?/) || [];
    open(id, s ? +s - 1 : 0);
  }
  addEventListener('hashchange', route);
  addEventListener('DOMContentLoaded', route);
})();
