(function () {
  "use strict";

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  }
  const lang = () => (load("qc_lang", "ru") === "kz" ? "kz" : "ru");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const UI = {
    ru: {
      title: "База знаний", nothing: "По этим условиям ничего не найдено",
      steps: "Сделай пошагово", sources: "Официальные инструкции", visuals: "На схемах",
      short: "Объяснение", when: "Когда и зачем", analogy: "Пример из жизни", body: "Подробнее", template: "Шаблон",
      example: "Примеры", mistakes: "Частые ошибки", remember: "Запомни", check: "Проверь себя",
      check_hint: "Сначала ответь сам, потом нажми на вопрос.", terms: "Слова для поиска", open_shop: "Открыть в магазине →",
      copy: "Скопировать", copied: "Скопировано", read: "Я прочитал(а)", unread: "Прочитано ✓ (нажми, чтобы снять)",
      prev: "← Назад", next: "Дальше →", pairs: { qa: "Курс QA, пары", one: "Пара" },
      gl_title: "Глоссарий", gl_note: "Термины по порядку пар: сверху то, что проходим раньше. Английский — русский — казахский. Нажми на тему, чтобы прочитать подробно.",
      gl_head: ["English", "Русский", "Қазақша", "Тема"], gl_other: "Другие темы курса", soon: "Тема появится позже.",
    },
    kz: {
      title: "Білім қоры", nothing: "Мұндай тақырып табылмады",
      steps: "Қадаммен орында", sources: "Ресми нұсқаулықтар", visuals: "Сызбалармен түсіндіру",
      short: "Түсіндіру", when: "Қашан және не үшін", analogy: "Өмірден мысал", body: "Толығырақ", template: "Үлгі",
      example: "Мысалдар", mistakes: "Жиі кездесетін қателер", remember: "Есте сақта", check: "Өзіңді тексер",
      check_hint: "Алдымен өзің жауап бер, содан кейін сұрақты бас.", terms: "Іздеуге арналған сөздер", open_shop: "Дүкеннен ашу →",
      copy: "Көшіру", copied: "Көшірілді", read: "Оқыдым", unread: "Оқылды ✓ (алып тастау үшін бас)",
      prev: "← Артқа", next: "Әрі қарай →", pairs: { qa: "QA курсы, сабақтар", one: "сабақ" },
      gl_title: "Глоссарий", gl_note: "Терминдер сабақтар ретімен: жоғарыда ертерек өтетініміз. Ағылшынша — орысша — қазақша. Толық оқу үшін тақырыпты бас.",
      gl_head: ["English", "Орысша", "Қазақша", "Тақырып"], gl_other: "Курстың басқа тақырыптары", soon: "Тақырып кейін қосылады.",
    }
  };
  const u = k => UI[lang()][k];

  const tr = (ru, kz) => lang() === 'kz' ? kz : ru;
  /* Russian plural: 1 тема, 3 темы, 5 тем. Kazakh nouns do not change after numbers. */
  const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };
  const ORDER = ["tools", "k1", "practice", "toolkit", "k2", "extra"];
  const topics = (window.KB || []).slice().sort((a, b) =>
    ORDER.indexOf(a.block) - ORDER.indexOf(b.block) || (a.n == null ? -1 : a.n) - (b.n == null ? -1 : b.n));
  const byId = id => topics.find(x => x.id === id);
  const readSet = () => new Set(load("qc_kb_read", []) || []);
  const toolIds = ['tool-postman', 'tool-jira', 'tool-zephyr', 'tool-sheets', 'tool-figma', 'tool-swagger', 'tool-trello', 'tool-elements', 'tool-network', 'tool-console', 'tool-storage', 'tool-responsive', 'tool-evidence', 'api-client', 'playwright-basics', 'tool-logs'];
  const paths = {
    bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
    back:'<path d="M20 12H4l6-6m-6 6 6 6"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    close:'<path d="m6 6 12 12m0-12L6 18"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 15h3m4 0h3"/>',
    dictionary:'<path d="M7 3h12v18H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zm-3 15a3 3 0 0 1 3-3h12M9 11l2-5h1l2 5M10 10h3"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>',
    history:'<path d="M3 10a9 9 0 1 1 2 8M3 5v5h5m4-3v5l4 2"/>',
    checklist:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8 11l1 1 2-2m2 1h3m-8 5 1 1 2-2m2 1h3"/>',
    bug:'<rect x="7" y="7" width="10" height="14" rx="5"/><path d="M9 7V5a3 3 0 0 1 6 0v2M7 10 3 7m14 3 4-3M7 14H2m15 0h5M8 18l-4 3m12-3 4 3m-8-6v5"/>',

    inspect: '<path d="M4 4h16v16H4zM9 2v20M2 9h20m-7 4 6 3-4 1-1 4z"/>',
    network: '<circle cx="5" cy="12" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="19" cy="19" r="3"/><path d="m8 11 8-5M8 13l8 5"/>',
    console: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3m6 1h4"/>',
    storage: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
    device: '<rect x="7" y="2" width="11" height="20" rx="2"/><path d="M11 18h3M3 6v12"/>',
    camera: '<path d="M3 7h5l2-3h4l2 3h5v14H3z"/><circle cx="12" cy="13" r="4"/>',
    api: '<path d="m7 5-5 7 5 7m10-14 5 7-5 7m-3-18-4 22"/>',
    tests: '<path d="M9 2h6m-5 0v8L4 21h16l-6-11V2M8 15h8"/>',
    logs: '<path d="M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1"/>',
    report: '<path d="M5 3h10l4 4v14H5zm9 0v5h5M8 12h8m-8 4h5"/>',
    book: '<path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1zm0 0v15"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.book}</svg>`;
  const specificIcons = {'start-here':'compass','testing-qa':'search',checklist:'checklist','test-case':'tests','bug-report':'bug','work-templates':'report','pc-minimum':'console',mindmap:'network','qa-report':'report',defense:'report'};
  const topicIcon = t => specificIcons[t.id] || (t.block === 'practice' ? (/auto|playwright|flaky/.test(t.id) ? 'tests' : 'api') : t.icon || 'book');
  const categories = [
    { id: 'theory', icon: 'book', title: tr('Основы тестирования', 'Тестілеу негіздері'), match: tp => ['k1', 'k2', 'extra'].includes(tp.block) },
    { id: 'toolkit', icon: 'inspect', title: tr('Инструменты QA', 'QA құралдары'), match: tp => tp.block === 'toolkit' || toolIds.includes(tp.id) },
    { id: 'practice', icon: 'api', title: tr('API и автотесты', 'API және автотесттер'), match: tp => tp.block === 'practice' },
    { id: 'templates', icon: 'report', title: tr('Шпаргалки и шаблоны', 'Анықтамалар мен үлгілер'), match: tp => tp.block === 'tools' || Boolean(tp.ru.template) }
  ];

  /* ---------- tiny markdown: paragraphs, lists, tables, ``` blocks, **b**, `code`, [link](url), ### h ---------- */
  function inline(s) {
    return esc(s)
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, href) => `<a href="${href}">${txt}</a>`);
  }
  function md(text) {
    if (!text) return "";
    const lines = String(text).split("\n");
    let html = "", i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (line.trim().startsWith("```")) {
        const buf = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) buf.push(lines[i++]);
        i++;
        html += `<pre class="kb-pre">${esc(buf.join("\n"))}</pre>`;
      } else if (/^\s*\|/.test(line)) {
        const rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
        const cells = r => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(c => c.trim());
        const body = rows.filter(r => !/^\s*\|[\s:|-]+\|\s*$/.test(r));
        html += `<div class="kb-tablewrap" tabindex="0"><table class="kb-table"><thead><tr>${cells(body[0]).map(c => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>` +
          body.slice(1).map(r => `<tr>${cells(r).map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("") + "</tbody></table></div>";
      } else if (/^\s*[-•]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-•]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-•]\s+/, ""));
        html += `<ul>${items.map(x => `<li>${inline(x)}</li>`).join("")}</ul>`;
      } else if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+\.\s+/, ""));
        html += `<ol>${items.map(x => `<li>${inline(x)}</li>`).join("")}</ol>`;
      } else if (/^###\s+/.test(line)) {
        html += `<h3>${inline(line.replace(/^###\s+/, ""))}</h3>`;
        i++;
      } else if (!line.trim()) {
        i++;
      } else {
        const buf = [];
        while (i < lines.length && lines[i].trim() && !/^\s*([-•]\s|\d+\.\s|\||```|###\s)/.test(lines[i])) buf.push(lines[i++]);
        html += `<p>${buf.map(inline).join("<br>")}</p>`;
      }
    }
    return html;
  }

  function label(tp) {
    return tp[lang()].title;
  }
  function haystack(tp) {
    const parts = [JSON.stringify(tp.ru), JSON.stringify(tp.kz)];
    (tp.terms || []).forEach(t => parts.push(t.join(" ")));
    return parts.join(" ").toLowerCase();
  }


  const plain = text => String(text || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`#]/g, '').replace(/\s+/g, ' ').trim();
  const cleanTitle = tp => label(tp).replace(/^[⌨🧭📌📖📝]\s*/u,'');
  const savedSet = () => new Set(load("qc_kb_saved", []) || []);
  const numTopics = n => n + ' ' + tr(plural(n,'тема','темы','тем'), 'тақырып');
  const pairName = n => tr('Пара ' + n, n + '-сабақ');
  const arr = (set) => topics.filter(t => set.has(t.id));
  const app = document.getElementById('app');
  const display = ['all','saved','read'];
  const isEditor = el => el.closest('input,textarea,select,[contenteditable="true"]');
  const narrow = matchMedia('(max-width: 700px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const categoryOf = t => categories.find(c => ({toolkit:'toolkit',practice:'practice',tools:'templates'}[t.block] || 'theory') === c.id);
  const categoryById = id => categories.find(c => c.id === id);
  const bookmarkText = on => on ? tr('Убрать из закладок','Бетбелгіден өшіру') : tr('Добавить в закладки','Бетбелгіге қосу');
  const groups = categories.map(c => ({...c, count: topics.filter(c.match).length}));
  const clean = text => String(text).toLowerCase().replace(/ё/g,'е').replace(/[-–—_.,\s]+/g,' ').trim();
  const searchIndex = new Map(topics.map(t => [t.id, {
    title:clean(t.ru.title + ' ' + t.kz.title),
    terms:clean((t.terms || []).flat().join(' ')),
    body:clean(haystack(t) + ' ' + JSON.stringify(window.STUDY_CONTENT?.examples?.[t.id] || []))
  }]));
  const firstIds = ['start-here','testing-qa','checklist','test-case','bug-report','work-templates'];
  function score(t, words) {
    const index = searchIndex.get(t.id);
    let sum = 0;
    for (const w of words) {
      if (index.title.includes(w)) sum += 8;
      else if (index.terms.includes(w)) sum += 4;
      else if (!index.body.includes(w)) return -1;
    }
    return sum;
  }

  // Keep catalog filters in the URL. Old #catalog-* and direct links from lessons still work.
  function filters(hash) {
    const [name,query] = hash.split('?');
    const params = new URLSearchParams(query);
    const group = name.startsWith('catalog-') ? name.slice(8) : 'all';
    const pair = Number(params.get('pair'));
    return {
      group:categoryById(group) ? group : 'all', q:params.get('q') || '',
      pair:Number.isInteger(pair) && pair>=1 && pair<=26 ? pair : 0,
      tab:display.includes(params.get('view')) ? params.get('view') : 'all'
    };
  }
  function filterHash(state) {
    const p = new URLSearchParams();
    if (state.q) p.set('q',state.q);
    if (state.pair) p.set('pair',state.pair);
    if (state.tab !== 'all') p.set('view',state.tab);
    return '#catalog-' + state.group + (p.size ? '?' + p : '');
  }
  let state = filters(''), activeList = [], currentTopic = null, searchSession = false;
  let activeJump = '', sectionNodes = [], catalogY = 0;
  function matches() {
    const category = categoryById(state.group);
    const set = state.tab === 'saved' ? savedSet() : state.tab === 'read' ? readSet() : null;
    const words = clean(state.q).split(' ').filter(Boolean);
    const rows = [];
    for (const [i,t] of topics.entries()) {
      if (set && !set.has(t.id) || category && !category.match(t) || state.pair && !t.pairs?.qa?.includes(state.pair)) continue;
      const rank = score(t,words);
      if (rank < 0) continue;
      const featured = firstIds.indexOf(t.id);
      let order = i;
      if (state.group === 'toolkit') order = t.id === 'tool-software-map' ? -1 : toolIds.indexOf(t.id);
      else if (!category && !state.pair && featured >= 0) order = featured - firstIds.length;
      rows.push({t,rank,order});
    }
    return rows.sort((a,b)=>b.rank-a.rank || a.order-b.order).map(row => row.t);
  }

  const searchLabel = tr('Поиск по базе знаний','Білім қорынан іздеу');
  app.innerHTML = `<div id="library" class="library">
    <div class="lib-head">
      <h1>${u('title')}</h1>
      <div id="lib-resume"></div>
    </div>
    <div class="lib-bar">
      <a class="lib-return lib-control" id="lib-return" href="#home">${icon('back')}<span>${tr('К темам','Тақырыптар')}</span></a>
      <form role="search" class="lib-search" id="kb-search-form">
        <label class="sr-kb" for="kb-q">${searchLabel}</label>${icon('search')}
        <input id="kb-q" type="search" autocomplete="off" placeholder="${tr('Найти тему или термин','Тақырыпты не терминді іздеу')}">
        <kbd aria-hidden="true">/</kbd>
        <button type="button" data-clear-search aria-label="${tr('Очистить поиск','Іздеуді тазалау')}" hidden>${icon('close')}</button>
      </form>
      <label class="lib-pair lib-control">${icon('calendar')}<span class="sr-kb">${tr('Выбрать пару','Сабақты таңдау')}</span>
        <select id="lib-pair"><option value="0">${tr('Все пары','Барлық сабақ')}</option>${Array.from({length:26},(_,i)=>`<option value="${i+1}">${pairName(i+1)}</option>`).join('')}</select>${icon('down')}
      </label>
      <a class="lib-control lib-gloss" href="#glossary">${icon('dictionary')}${tr('Глоссарий','Сөздік')}</a>
    </div>
    <div id="kb-main"></div>
  </div>`;
  const library = document.getElementById('library'), main = document.getElementById('kb-main');
  const input = document.getElementById('kb-q'), pairSelect = document.getElementById('lib-pair');
  const back = document.getElementById('lib-return'), clear = app.querySelector('[data-clear-search]');
  const showClear = () => {
    library.classList.toggle('has-query',Boolean(input.value.trim()));
    clear.hidden = !input.value;
    clear.previousElementSibling.hidden = !clear.hidden;
  };
  const pageKind = kind => {
    library.dataset.view = kind;
    const dictionary = kind === 'glossary';
    input.placeholder = dictionary ? tr('Найти слово в глоссарии','Сөздіктен сөз іздеу') : tr('Найти тему или термин','Тақырыпты не терминді іздеу');
    input.labels[0].textContent = dictionary ? input.placeholder : searchLabel;
    sectionNodes = [];
    activeJump = '';
    clear.hidden = true;
    input.value = kind === 'catalog' ? state.q : '';
    pairSelect.value = String(state.pair);
    back.href = filterHash(state);
    showClear();
    document.title = u('title') + ' · QA Portal';
  };
  function bookmark(t,saved) {
    return `<button type="button" class="lib-star" data-save="${t.id}" aria-label="${esc(bookmarkText(saved)+' · '+cleanTitle(t))}" aria-pressed="${saved}" title="${bookmarkText(saved)}">${icon('bookmark')}</button>`;
  }
  function drawCategories() {
    const last = byId(load('qc_kb_last',''));
    const done = arr(readSet()).length;
    document.getElementById('lib-resume').innerHTML = last ?
      `<a href="#${last.id}" class="lib-resume">${icon('history')}<span>${tr('Продолжить','Жалғастыру')} · ${esc(cleanTitle(last))}</span>${icon('arrow')}</a>` :
      `<a href="#start-here" class="lib-resume">${icon('compass')}${tr('С чего начать','Неден бастау керек')}${icon('arrow')}</a>`;
    main.innerHTML = `<nav class="lib-categories" aria-label="${tr('Разделы','Бөлімдер')}">
      ${groups.map(c=>`<a href="${filterHash({...state,group:c.id})}" class="lib-category tone-${c.id}" data-group="${c.id}">
        <span class="lib-amount">${numTopics(c.count)}</span>
        <span class="lib-illustration">${window.KB_ART?.[c.id] || icon(c.icon)}</span>
        <strong>${c.title}</strong>
        <span class="lib-arrow">${icon('arrow')}</span>
      </a>`).join('')}
    </nav>
    <section class="lib-results" aria-label="${tr('Каталог тем','Тақырыптар каталогы')}">
      <div class="lib-tabs">
        <nav aria-label="${tr('Мои темы','Менің тақырыптарым')}">
          <a href="#catalog-all" data-tab="all">${tr('Все темы','Барлық тақырып')}</a>
          <a href="#catalog-all?view=saved" data-tab="saved">${icon('bookmark')}${tr('Закладки','Бетбелгілер')}<small></small></a>
          <a href="#catalog-all?view=read" data-tab="read">${icon('check')}${tr('Прочитано','Оқылды')}<small>${done || ''}</small></a>
        </nav>
        <span id="lib-total" role="status"></span>
      </div>
      <div id="lib-active"></div>
      <div id="lib-cards"></div>
    </section>`;
  }
  function card(t,i,saved,done) {
    const text = plain(t[lang()].short);
    const intro = text.match(/^.{32,145}?[.!?](?=\s|$)/u)?.[0] || '';
    const summary = t.id === 'start-here' ? tr('Как открыть урок, найти свой вариант и отправить первую работу в Discord.', 'Сабақты ашу, өз нұсқаңды табу және алғашқы жұмысты Discord арқылы жіберу жолы.') : intro.length <= 150 && intro.length > 35 ? intro :
      text.length > 136 ? text.slice(0,133).replace(/\s+\S*$/,'') + '…' : text;
    const group = categoryOf(t);
    const pair = state.pair || t.pairs?.qa?.[0];
    return `<article class="lib-card tone-${group.id}" style="--order:${Math.min(i,8)}">
      <div class="lib-card-top">
        <span class="lib-icon">${icon(topicIcon(t))}</span>
        <span>${pair ? pairName(pair) : group.title}</span>
        ${done ? `<span class="lib-done" title="${tr('Прочитано','Оқылды')}">${icon('check')}<span class="sr-kb">${tr('Прочитано','Оқылды')}</span></span>` : ''}
        ${bookmark(t,saved)}
      </div>
      <h2><a href="#${t.id}">${esc(cleanTitle(t))}</a></h2>
      <p>${esc(summary)}</p>
      <div class="lib-card-end"><span>${icon('clock')}${t.minutes || 3} ${tr('мин','мин')}</span>${icon('arrow')}</div>
    </article>`;
  }
  function drawResults(animate = true) {
    const saved = savedSet(), done = readSet(), group = categoryById(state.group);
    activeList = matches();
    for (const a of main.querySelectorAll('[data-group]')) {
      const selected = a.dataset.group === state.group;
      a.setAttribute('aria-current', selected ? 'true' : 'false');
      a.href = filterHash({...state,group:selected ? 'all' : a.dataset.group});
    }
    for (const a of main.querySelectorAll('[data-tab]')) {
      const tab = a.dataset.tab;
      a.setAttribute('aria-current', tab === state.tab ? 'page' : 'false');
      a.href = filterHash({...state,tab,group:tab === 'all' ? 'all' : state.group});
      if (tab === 'saved') a.querySelector('small').textContent = arr(saved).length || '';
    }
    document.getElementById('lib-total').textContent = numTopics(activeList.length);
    const clearOne = (key, label) => `<button type="button" data-clear="${key}">${esc(label)}${icon('close')}</button>`;
    document.getElementById('lib-active').innerHTML = [
      group ? clearOne('group',group.title) : '',
      state.pair ? clearOne('pair',pairName(state.pair)) : '',
      state.q.trim() ? clearOne('q','«'+state.q.trim()+'»') : ''
    ].join('');
    const grid = document.getElementById('lib-cards');
    grid.classList.toggle('lib-animated',animate);
    grid.innerHTML = activeList.length ? activeList.map((t,i)=>card(t,i,saved.has(t.id),done.has(t.id))).join('') :
      `<div class="lib-empty">${icon(state.tab === 'saved' ? 'bookmark' : 'search')}
        <h2>${state.tab === 'saved' && !arr(saved).length ? tr('Сохрани тему значком закладки на карточке','Карточкадағы бетбелгі белгісін басып тақырыпты сақта') :
        state.tab === 'read' && !arr(done).length ? tr('Отметь прочитанную тему в конце статьи','Мақаланың соңында оқылған тақырыпты белгіле') : u('nothing')}</h2>
        <a href="#home">${tr('Показать все темы','Барлық тақырыпты көрсету')}</a></div>`;
  }
  function copyBtn(text) {
    return `<button class="btn btn-small btn-ghost kb-copy" type="button" data-copy="${esc(text)}">${u("copy")}</button>`;
  }

  /* Situations from study-content.js; the first two rows repeat «Правильно» / «Неправильно». */
  function topicExamples(tp) {
    const rows = (window.STUDY_CONTENT?.examples?.[tp.id] || []).slice(2);
    if (!rows.length) return '';
    return `<h3 class="kb-examples-title">${tr('Ещё примеры','Тағы мысалдар')}</h3><div class="kb-examples">`
      + rows.map(r => { const [title, text, meaning] = r[lang()]; return `<article class="kb-example-card"><h4>${esc(title)}</h4><p>${inline(text)}</p><p class="kb-example-meaning">${inline(meaning)}</p></article>`; }).join('')
      + `</div>`;
  }

  function renderVisuals(tp) {
    const figures = window.KB_VISUALS?.[tp.id];
    if (!figures?.length) return '';
    const language = lang(), i = language === 'kz' ? 1 : 0;
    return `<p class="kb-visual-intro">${tr('Три схемы на примере задач кофейни. На телефоне схему можно прокрутить в сторону или открыть крупнее.', 'Кофехана міндеттері арқылы үш сызба. Телефонда сызбаны көлденең жылжытуға немесе үлкейтіп ашуға болады.')}</p>`
      + figures.map(f => {
        const src = `img/methods/${f.file}-${language}.svg`;
        return `<figure class="kb-visual"><div class="kb-visual-scroll" tabindex="0" role="region" aria-label="${esc(f.title[i])}"><img src="${src}" alt="${esc(f.alt[i])}" width="${f.width}" height="${f.height}" loading="lazy" decoding="async"></div><figcaption><h3>${esc(f.title[i])}</h3><p>${esc(f.caption[i])}</p><div class="kb-visual-credit"><a href="${src}" target="_blank" rel="noopener">${tr('Открыть схему крупнее', 'Сызбаны үлкейтіп ашу')} ↗</a><a href="${esc(f.href)}" target="_blank" rel="noopener">${tr('По теме:', 'Тақырып бойынша:')} ${esc(f.source[i])} ↗</a></div></figcaption></figure>`;
      }).join('')
      + `<p class="kb-visual-license">${tr('Оригинальные иллюстрации QA Portal,', 'QA Portal түпнұсқа суреттері,')} <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0</a>. ${tr('Можно свободно использовать в учебных материалах.', 'Оқу материалдарында еркін пайдалануға болады.')}</p>`;
  }

  function drawTopic(tp) {
    const c = tp[lang()];
    const testsTopic = Boolean(c.code);
    const practiceHref = tp.id === 'defense' ? 'defense.html' : c.exampleLink?.href || (testsTopic ? 'home.html?version=2.0' : tp.block === 'practice' || ['tool-postman','tool-network'].includes(tp.id) ? 'api-state.html' : 'menu.html?version=1.5');
    const list = activeList.includes(tp) ? activeList : topics;
    const idx = list.indexOf(tp);
    const prev = list[idx - 1], next = list[idx + 1];
    const done = readSet().has(tp.id);
    const sections = [];
    const sec = (key, html, cls) => {
      if (!html) return '';
      sections.push([key, u(key)]);
      const title = key === "template" ? u(key) + " · " + esc(cleanTitle(tp)) : u(key);
      return `<section class="kb-sec ${cls || ""}" id="kb-section-${key}"><h2>${title}</h2>${html}</section>`;
    };
    const content = tp.format === 'simple-guide' ? `${sec('short', md(c.short)
      + (c.more ? `<div class="lib-more">${md(c.more)}</div>` : '')
      + (c.steps?.length ? `<ol class="kb-simple-steps">${c.steps.map(s=>`<li>${inline(s)}</li>`).join('')}</ol>` : '')
      + (c.links?.length ? `<div class="kb-template-links">${c.links.map(l=>`<a href="${esc(l.href)}">${esc(l.label)} →</a>`).join('')}</div>` : '')
      + (c.idHelp ? `<details class="kb-simple-more"><summary>${tr('Как составить ID','ID қалай құрылады')}</summary>${md(c.idHelp)}</details>` : '')
      + (c.contract ? `<details class="kb-simple-more"><summary>${tr('Правила учебных API-запросов','Оқу API сұранысының ережелері')}</summary><ul>${c.contract.map(s=>`<li>${inline(s)}</li>`).join('')}</ul></details>` : ''), 'kb-short')}
      ${c.template ? sec('template', `<div class="kb-tpl"><pre class="kb-pre">${esc(c.template)}</pre>${copyBtn(c.template)}</div>`) : ''}
      ${sec('visuals', renderVisuals(tp))}
      ${sec('example', `<div class="kb-comparison kb-correct"><h3>${tr('Правильно','Дұрыс')}</h3>${md(c.good)}</div><div class="kb-comparison kb-incorrect"><h3>${tr('Неправильно','Қате')}</h3>${md(c.bad)}</div>`
      + topicExamples(tp)
      + (c.requestBody ? `<p>${tr('Body для POST /cart/items:','POST /cart/items үшін Body:')}</p><pre class="kb-pre">${esc(c.requestBody)}</pre>${copyBtn(c.requestBody)}` : '')
      + (c.code ? `<details class="kb-simple-more"><summary>${tr('Готовый код и объяснение строк','Дайын код және жол түсіндіруі')}</summary><pre class="kb-pre">${esc(c.code)}</pre>${copyBtn(c.code)}${md(c.codeNote)}</details>` : ''))}
      ${sec('mistakes', `<ul>${c.mistakes.map(m=>`<li>${inline(m)}</li>`).join('')}</ul>`)}` : `${sec("short", md(c.short), "kb-short")}
      ${sec('visuals', renderVisuals(tp))}
      ${sec("when", md(c.when))}
      ${sec("steps", c.steps ? `<ol class="kb-guide-steps">${c.steps.map(([title, text], i) => `<li><span class="kb-step-number">${i + 1}</span><div><h3>${esc(title)}</h3>${md(text)}</div></li>`).join('')}</ol>` : '')}
      ${sec("analogy", md(c.analogy), "kb-analogy")}
      ${sec("body", md(c.body))}
      ${c.template ? sec("template", `<div class="kb-tpl"><pre class="kb-pre">${esc(c.template)}</pre>${copyBtn(c.template)}</div>`) : ""}
      ${sec("example", md(c.example) + (c.exampleLink ? `<p><a class="btn btn-small" href="${c.exampleLink.href}" target="_blank" rel="noopener">${esc(c.exampleLink.label || u("open_shop"))}</a></p>` : ""), "kb-example")}
      ${sec("mistakes", c.mistakes?.length ? `<ul>${c.mistakes.map(m => `<li>${inline(m)}</li>`).join("")}</ul>` : "")}
      ${c.remember ? `<div class="kb-remember"><b>${u("remember")}:</b> ${inline(c.remember)}</div>` : ""}
      ${sec("check", c.check?.length ? `<p class="muted">${u("check_hint")}</p>` + c.check.map(([q, a]) => `<details class="kb-q"><summary>${inline(q)}</summary><div>${md(a)}</div></details>`).join("") : "")}
      ${sec('sources', tp.sources?.length ? `<ul class="kb-sources">${tp.sources.map(([title, href]) => `<li><a href="${href}" target="_blank" rel="noopener">${esc(title)} ↗</a></li>`).join('')}</ul>` : '')}`;
    const cat = categoryOf(tp);
    pageKind('article');
    document.title = cleanTitle(tp) + ' · ' + u('title');
    const sectionsNav = sections.map(([key,title]) =>
      `<button type="button" data-jump="kb-section-${key}">${title}</button>`).join('');
    const pairLinks = (tp.pairs?.qa || []).map(n=>`<a href="learn.html#qa-${n}">${pairName(n)}</a>`).join('');
    const neighbor = (t,forward) => t ? `<a href="#${t.id}"><small>${forward ? u('next') : u('prev')}</small><strong>${esc(cleanTitle(t))}</strong></a>` : '<span></span>';
    main.innerHTML = `<article class="lib-article tone-${cat.id}">
      <header class="lib-title">
        <a href="#catalog-${cat.id}" class="lib-section-link">${icon(topicIcon(tp))}${cat.title}</a>
        <span>${icon('clock')} ${tp.minutes} мин</span>${bookmark(tp,savedSet().has(tp.id))}
        <h1>${esc(cleanTitle(tp))}</h1>
        ${pairLinks ? `<div class="lib-pair-links">${pairLinks}</div>` : ''}
      </header>
      <nav class="lib-jumps" aria-label="${tr('В этой теме','Осы тақырыпта')}">
        <a class="lib-jump-back" href="${filterHash(state)}" aria-label="${tr('К темам','Тақырыптарға')}">${icon('back')}</a>
        <div>${sectionsNav}</div>
        <select class="lib-jump-select" aria-label="${tr('Открыть раздел статьи','Мақала бөлімін ашу')}">
          ${sections.map(([key,title])=>`<option value="kb-section-${key}">${title}</option>`).join('')}
        </select>
        <a class="lib-try" href="${esc(practiceHref)}">${tr('На практике','Тәжірибе')} ${icon('arrow')}</a>
      </nav>
      <div class="lib-prose">${content}
        ${tp.terms?.length ? `<details class="lib-terms"><summary>${u('terms')}</summary>${tp.terms.map(t=>`<p>${esc(t.filter(Boolean).join(" · "))}</p>`).join('')}</details>` : ''}
      </div>
      <footer>
        <button class="btn" id="kb-read" type="button" aria-pressed="${done}">${done ? u('unread') : u('read')}</button>
        <a href="${filterHash(state)}">${tr('Вернуться к темам','Тақырыптарға оралу')}</a>
      </footer>
      <nav class="lib-neighbors">${neighbor(prev,false)}${neighbor(next,true)}</nav>
    </article>`;
    save('qc_kb_last',tp.id);
    sectionNodes = [...main.querySelectorAll('.kb-sec[id]')];
    document.getElementById('kb-read').addEventListener('click', e => {
      const set = readSet();
      if (set.has(tp.id)) set.delete(tp.id); else set.add(tp.id);
      save('qc_kb_read',[...set]);
      e.currentTarget.setAttribute('aria-pressed',set.has(tp.id));
      e.currentTarget.textContent = set.has(tp.id) ? u('unread') : u('read');
    });
  }

  // Глоссарий по порядку пар единого курса: сначала термины первой пары, потом второй и т. д.
  function glossaryGroup(tp) {
    if (tp.block === "tools") return { order: 1e6, title: tp[lang()].title };
    const p = tp.pairs && tp.pairs.qa && tp.pairs.qa[0];
    if (p) return { order: p, title: lang() === "kz" ? `${p}-${u("pairs").one}` : `${u("pairs").one} ${p}` };
    return { order: 5e5, title: u("gl_other") };
  }

  function drawGlossary() {
    const q = clean(input.value);
    const list = topics.map(tp=>({...tp,terms:(tp.terms || []).filter(term =>
      !q || clean(term.join(' ') + ' ' + tp.ru.title + ' ' + tp.kz.title).includes(q))}))
      .filter(tp => tp.terms.length)
      .map(tp => ({ tp, g: glossaryGroup(tp) }))
      .sort((a, b) => a.g.order - b.g.order || (a.tp.n == null ? 0 : a.tp.n) - (b.tp.n == null ? 0 : b.tp.n));
    let html = "", lastGroup = null;
    list.forEach(({ tp, g }) => {
      if (g.title !== lastGroup) {
        html += `<tr class="kb-gl-group"><td colspan="4">${esc(g.title)}</td></tr>`;
        lastGroup = g.title;
      }
      tp.terms.forEach(t => {
        html += `<tr><td><b>${esc(t[0] || "—")}</b></td><td>${esc(t[1] || "—")}</td><td>${esc(t[2] || "—")}</td>` +
          `<td><a href="#${tp.id}">${esc(cleanTitle(tp))}</a></td></tr>`;
      });
    });
    document.getElementById("kb-main").innerHTML = `
      <h1>${u("gl_title")}</h1>
      <p class="muted">${u("gl_note")}</p>
      ${list.length ? `<div class="kb-tablewrap" tabindex="0"><table class="kb-table kb-gl"><thead><tr>${u("gl_head").map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>
      ${html}
      </tbody></table></div>` : `<p class="lib-empty" role="status">${u("nothing")}</p>`}`;
  }

  // Topics merged into another one keep their old links working.
  const MERGED = { 'decision-table': 'design-techniques', 'client-server': 'api-basics', 'api-first-request': 'api-client', 'tool-bugtracker': 'tracker', 'tool-youtrack': 'tool-jira' };

  let queued = false;
  function updateJump() {
    queued = false;
    if (!sectionNodes.length) return;
    const top = document.getElementById('header').getBoundingClientRect().bottom + main.querySelector('.lib-jumps').offsetHeight + 40;
    const section = sectionNodes.filter(el=>el.getBoundingClientRect().top<=top).pop() || sectionNodes[0];
    if (section.id === activeJump) return;
    main.querySelector('.lib-jump-select').value = section.id;
    activeJump = section.id;
    for (const b of main.querySelectorAll('[data-jump]')) {
      const selected = b.dataset.jump === activeJump;
      b.setAttribute('aria-current',selected ? 'location' : 'false');
      if (selected && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.offsetLeft - 6;
    }
  }
  function onScroll() {
    if (!sectionNodes.length || queued) return;
    queued = true;
    requestAnimationFrame(updateJump);
  }
  function route() {
    let id = location.hash.slice(1);
    if (MERGED[id]) { id = MERGED[id]; history.replaceState(null, '', '#' + id); }
    currentTopic = byId(id);
    searchSession = false;
    let y = 0;
    if (!currentTopic && new URLSearchParams(location.search).has('open')) {
      const target = new URL(location.href);
      target.searchParams.delete('open');
      history.replaceState(history.state, '', target);
    }
    if (id === 'glossary') {
      pageKind('glossary');
      drawGlossary();
    } else if (currentTopic) {
      activeList = matches();
      drawTopic(currentTopic);
      // Direct template links also work when only the article hash changed.
      if (new URLSearchParams(location.search).get('open') === 'template') {
        const template = main.querySelector('#kb-section-template');
        if (template) {
          y = template.getBoundingClientRect().top + scrollY - document.getElementById('header').offsetHeight - main.querySelector('.lib-jumps').offsetHeight - 14;
          template.setAttribute('tabindex','-1');
          template.focus({preventScroll:true});
        }
      }
      requestAnimationFrame(updateJump);
    } else {
      const old = filterHash(state);
      state = filters(id);
      if (id !== 'home' && old === filterHash(state) && library.dataset.view !== 'catalog') y = catalogY;
      pageKind('catalog');
      drawCategories();
      drawResults(!y);
    }
    window.scrollTo(0,y);
    if (currentTopic) updateJump();
  }
  function applyFilters(next, typing=false) {
    state = next;
    const fromArticle = library.dataset.view !== 'catalog';
    const hash = filterHash(state);
    if (hash !== location.hash) {
      history[typing && searchSession ? 'replaceState' : 'pushState'](null,'',hash);
    }
    searchSession = typing;
    if (fromArticle) {
      currentTopic = null;
      pageKind('catalog');
      drawCategories();
    }
    pairSelect.value = String(state.pair);
    if (input.value !== state.q) input.value = state.q;
    showClear();
    drawResults(!typing);
    catalogY = 0;
    if (typing || fromArticle) window.scrollTo(0,narrow.matches && typing ? Math.max(0, input.getBoundingClientRect().top + scrollY - document.getElementById('header').offsetHeight - 10) : 0);
    else if (narrow.matches || scrollY > main.offsetTop) main.querySelector('.lib-results').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  }
  function search() {
    if (library.dataset.view === 'glossary') {
      showClear();
      drawGlossary();
      window.scrollTo(0,0);
      return;
    }
    const base = currentTopic ? filters('') : state;
    applyFilters({...base, q:input.value},true);
  }
  input.addEventListener('input',search);
  pairSelect.addEventListener('change',()=>applyFilters({...state,pair:Number(pairSelect.value)}));
  document.getElementById('kb-search-form').addEventListener('submit', e => {
    e.preventDefault();
    search();
    main.querySelector('.lib-card h2 a')?.focus();
  });
  document.addEventListener('keydown',e=>{
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isEditor(e.target) && !document.querySelector('dialog[open]')) {
      e.preventDefault(); input.focus(); input.select();
    }
    if (e.key === 'Escape' && e.target === input && input.value) {
      e.preventDefault(); input.value = ''; search();
    }
  });
  main.addEventListener('change',e=>{
    if (e.target.matches('.lib-jump-select')) main.querySelector('[data-jump="'+e.target.value+'"]').click();
  });
  app.addEventListener('click',e=>{
    const button = e.target.closest('button');
    const anchor = e.target.closest('a');
    if (anchor && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && !e.button) {
      if (anchor.matches('[data-group],[data-tab]')) {
        e.preventDefault(); applyFilters(filters(anchor.hash.slice(1))); return;
      }
      if (library.dataset.view === 'catalog' && (byId(anchor.hash.slice(1)) || anchor.hash === '#glossary')) catalogY = scrollY;
      if (anchor.hash === '#home' && location.hash === '#home') { e.preventDefault(); route(); }
    }
    if (!button) return;
    const {jump,save:id,clear:field,copy} = button.dataset;
    if (id) {
      const s = savedSet(), t = byId(id);
      if (s.has(id)) s.delete(id); else s.add(id);
      save('qc_kb_saved',[...s]);
      const on = s.has(id);
      button.setAttribute('aria-pressed',on);
      button.setAttribute('aria-label',bookmarkText(on)+' · '+cleanTitle(t));
      button.title = bookmarkText(on);
      if (!currentTopic) {
        if (state.tab === 'saved') drawResults(false);
        else main.querySelector('[data-tab=saved] small').textContent = arr(s).length || '';
      }
    } else if (button === clear && library.dataset.view === 'glossary') {
      input.value = '';
      search();
      input.focus();
    } else if (field !== undefined || button === clear) {
      const key = field || 'q';
      applyFilters({...state,[key]:filters('')[key]});
      if (key === 'q') input.focus();
    } else if (jump) {
      const section = document.getElementById(jump);
      const offset = document.getElementById('header').offsetHeight + main.querySelector('.lib-jumps').offsetHeight + 14;
      window.scrollTo({top:section.getBoundingClientRect().top + scrollY - offset,behavior:reduced.matches?'instant':'smooth'});
      section.setAttribute('tabindex','-1');
      section.focus({preventScroll:true});
    } else if (copy !== undefined) {
      const done = () => { button.textContent = u('copied'); setTimeout(()=>{button.textContent = u('copy');},1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(copy).then(done,()=>prompt('Ctrl+C',copy));
      else prompt('Ctrl+C',copy);
    }
  });
  window.addEventListener('hashchange',route);
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  route();
})();
