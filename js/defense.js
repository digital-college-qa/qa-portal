(function () {
  "use strict";
  const load = (key, fallback) => {
    try { const raw = localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw); } catch (e) { return fallback; }
  };
  const L = load("qc_lang", "ru") === "kz" ? "kz" : "ru";
  const D = window.DEFENSE_CONTENT, C = D[L];
  document.title = C.title + " · QA Portal";
  document.documentElement.lang = L === "kz" ? "kk" : "ru";
  const app = document.getElementById("app");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const md = s => esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1 ↗</a>');
  const tr = (ru, kz) => (L === "kz" ? kz : ru);

  const copies = [];

  const paras = list => list.map(p => `<p>${md(p)}</p>`).join("");
  const links = list => `<div class="ln-first-links">${list.map(([label, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`).join("")}</div>`;
  const code = (text, label) => {
    copies.push(text);
    return `<div class="ln-code"><pre>${esc(text)}</pre><button type="button" class="btn btn-ghost ln-copy" data-copy="${copies.length - 1}">${esc(label || tr("Скопировать", "Көшіру"))}</button></div>`;
  };
  const section = (id, title, body) => `<section class="ln-sec" aria-labelledby="df-${id}"><h2 id="df-${id}">${title}</h2>${body}</section>`;

  const symbols = {
    report:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8 11l1 1 2-2m2 1h3m-8 5 1 1 2-2m2 1h3"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>',
    layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    bulb:'<path d="M9 18v-2c0-2-4-3-4-8a7 7 0 0 1 14 0c0 5-4 6-4 8v2zM10 21h4M12 18v-6L9 9m3 3 3-3"/>',
    browser:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.1m3 0h.1M7 14h3m-3 3h5"/><circle cx="16" cy="14" r="2.5"/><path d="m18 16 3 3"/>',
    api:'<circle cx="5" cy="12" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="19" cy="19" r="3"/><path d="m8 11 8-5M8 13l8 5"/>',
    code:'<path d="m7 6-5 6 5 6M17 6l5 6-5 6M14 3l-4 18"/>',
    map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
    arrow:'<path d="M6 18 18 6M6 6h12v12"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>'
  };
  const icon = key => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[key]}</svg>`;
  const reviewLabel = tr("Что повторить перед защитой","Қорғау алдында нені қайталау керек?");
  function review() {
    const cards = C.review.map(group => `<article class="df-group">
      <h3><span>${icon(group.icon)}</span>${esc(group.title)}</h3>
      <div class="df-topics">${group.topics.map(([label,href]) =>
        `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}${icon('arrow')}</a>`).join('')}</div>
      <details><summary>${esc(group.question)}${icon('down')}</summary><p>${esc(group.answer)}</p></details>
    </article>`).join('');
    return section('review', reviewLabel, `
      <p class="df-how">${tr("Выбери один баг из проекта. По ссылкам повтори нужные темы, затем ответь на вопрос своими словами. Нажми на вопрос, чтобы увидеть пример.",
        "Жобаңнан бір багты таңда. Сілтемелер арқылы қажетті тақырыптарды қайталап, сұраққа өз сөзіңмен жауап бер. Мысалды көру үшін сұрақты бас.")}</p>
      <div class="df-story">
        <strong>${tr("Пример на 20 секунд · кинотеатр","20 секундтық мысал · кинотеатр")}</strong>
        <p>${tr("«Старый тест проверял два обычных билета. Я добавил смену одного места на VIP и возврат к заказу. По тарифу ожидал 6 000 ₸, на экране увидел 5 000 ₸. Так сработал пятый принцип — новые шаги помогли найти ошибку, которую прежний тест пропускал».",
          "«Бұрынғы тест екі қарапайым билетті тексеретін. Бір орынды VIP орынға ауыстырып, тапсырысқа қайта оралуды қостым. Тариф бойынша 6 000 ₸ күттім, экранда 5 000 ₸ көрдім. Бесінші принцип осылай көмектесті. Жаңа қадамдар бұрынғы тест байқамаған қатені анықтады».")}</p>
      </div>
      <p class="df-how">${tr("В три минуты включи только то, что объясняет твой результат. Остальные примеры пригодятся для вопросов. Рассказывай о тех действиях, которые выполнил сам.",
        "Үш минутта нәтижеңді түсіндіретін тұстарды ғана айт. Қалған мысалдар сұрақтарға дайындалуға көмектеседі. Өзің жасаған әрекеттерді сипатта.")}</p>
      <div class="df-grid">${cards}</div>
      <a class="df-all" href="kb.html#defense" target="_blank" rel="noopener">${icon('book')}${tr("Как связать свой баг с одним из семи принципов","Өз багыңды жеті принциптің бірімен қалай байланыстыруға болады?")}${icon('arrow')}</a>`);
  }

  const slides = C.slides.map((slide, i) => {
    const [image, time] = window.DEFENSE_PLAN[i];
    return { ...slide, id: 'df-slide-' + (i + 1), time, image: `img/lessons/screens/project-five-${image}-${L}.png?v=2` };
  });
  const questionTime = "3:00–5:00";
  function criteria() {
    const cards = slides.map(({ title, brief, panels, ready, time, image, id, exception, speech }, i) => {
      const example = tr(`Слайд ${i + 1}. Пример про кинотеатр`, `${i + 1}-слайд. Кинотеатр мысалы`);
      return `<details class="df-slide" id="${id}"${i === 0 ? ' open' : ''}>
        <summary>
          <span class="df-num">${i + 1}</span>
          <span class="df-heading"><strong>${esc(title)}</strong><span>${esc(brief)}</span></span>
          <span class="df-time">${time}</span>${icon("down")}
        </summary>
        <div class="df-slide-body">
          <div>
            <dl class="df-panels">${panels.map(([label, text]) =>
              `<div><dt>${esc(label)}</dt><dd>${md(text)}</dd></div>`).join('')}</dl>
            ${exception ? `<div class="df-exception"><strong>${esc(exception[0])}</strong><p>${esc(exception[1])}</p></div>` : ''}
          </div>
          <div class="df-aside">
            <a class="df-preview" href="${image}" target="_blank" rel="noopener">
              <img src="${image}" loading="${i === 0 ? 'eager' : 'lazy'}" width="1440" height="810" alt="${esc(example + '. ' + title)}">
              <span>${tr('Открыть пример слайда','Слайд мысалын ашу')}${icon('arrow')}</span>
            </a>
            ${speech ? `<div class="df-speech"><strong>${tr('Как рассказать за 40 секунд', '40 секундта қалай айтуға болады?')}</strong>
              <p>${esc(speech)}</p></div>` : ''}
            <div class="df-verify"><strong>${tr('Как проверить готовность','Дайындықты тексеру')}</strong>
              <p>${esc(ready)}</p></div>
          </div>
        </div>
      </details>`;
    }).join('');
    return section("accept", tr("Критерии приёмки проекта", "Жобаны қабылдау талаптары"), `
      ${paras(C.about)}
      <div class="df-tools">
        <h3>${tr('Структура пяти слайдов','Бес слайдтың құрылымы')}</h3>
        <button type="button" class="df-toggle" aria-controls="${slides.map(s=>s.id).join(' ')}">${tr('Раскрыть все','Барлығын ашу')}</button>
      </div>
      <div class="df-slides">${cards}</div>`);
  }

  function folder() {
    const rows = C.accept.map(([name, requirement]) =>
      `<div><dt>${esc(name)}</dt><dd>${md(requirement)}</dd></div>`).join("");
    return section("folder", tr("Что приложить к презентации", "Презентацияға не қосу керек?"),
      `<p>${tr("Сложи полные материалы в одну папку. По ID со слайда ментор должен найти исходную проверку и её результат.",
        "Толық материалдарды бір бумаға жина. Слайдтағы ID арқылы ментор бастапқы тексеру мен нәтижені таба алуы керек.")}</p>
      <dl class="df-rubric">${rows}</dl>`);
  }

  function talk() {
    const rows = slides.map(({ id, title, say, time }, i) =>
      `<li><span class="df-time">${time}</span><div><strong><a href="#${id}">${i + 1}. ${esc(title)}</a></strong>${esc(say)}</div></li>`
    ).join("");
    const outline = slides.map(({ title, panels, time, exception }, i) =>
      [`${i + 1}. ${time}  ${title}`, ...panels.concat(exception ? [exception] : []).map(([label, body]) =>
        `• ${label}. ${body.replace(/\*\*|`/g, '')}`)].join("\n")).join("\n\n");
    const prompt = [C.ai, C.about[0], outline, C.aiEnd].join("\n\n");
    return section("talk", tr("Что показать за три минуты", "Үш минутта нені көрсету керек?"),
      `<p>${esc(C.note)}</p><ol class="df-timeline">${rows}
        <li><span class="df-time">${questionTime}</span><div><strong>${esc(C.questions[0])}</strong>${esc(C.questions[1])}</div></li>
      </ol>
      <p class="df-check">${esc(C.check)}</p>
      <details class="df-ready">
        <summary>${tr("Промпт для ИИ по пяти слайдам", "Бес слайдқа арналған ЖИ промпты")}</summary>
        <p>${tr("Перед отправкой удали из отчёта ключи и личные данные. Добавь свои скриншоты и сверь каждое число с результатами прогонов.",
        "Жібермес бұрын есептен кілттер мен жеке деректерді алып таста. Өз скриншоттарыңды қосып, әр санды тексеру нәтижесімен салыстыр.")}</p>
        ${code(prompt, tr("Скопировать промпт","Промптты көшіру"))}
      </details>`);
  }

  function templatesFor(f) {
    const templates = f.templates.map(([name, text]) => '<h3>' + esc(name) + '</h3>' + code(text)).join("");
    return `<details id="df-templates" class="ln-sec df-ready">
        <summary>${tr("Пример тест-кейса и шаблоны для папки проекта","Тест-кейс мысалы мен жоба бумасына арналған үлгілер")}</summary>
        <p>${esc(f.example)}</p>${templates}
      </details>${links(f.links)}`;
  }

  function render() {
    app.innerHTML = `<div class="wrap section ln ln-first ln-two-level df">
      <div class="ln-crumbs"><a href="learn.html#qa">${tr("Уроки", "Сабақтар")}</a> › ${tr("Защита", "Қорғау")}</div>
      <h1>${esc(C.title)}</h1>
      <p class="df-lead">${md(C.lead)}</p>
      <nav class="df-nav" aria-label="${tr("Подготовка к защите","Қорғауға дайындық")}">
        <a class="df-highlight" href="#df-accept">${tr("5 слайдов","5 слайд")}</a>
        <a href="#df-folder">${tr("Папка проекта","Жоба бумасы")}</a>
        <a href="#df-review">${icon("book")}${tr("Что повторить","Нені қайталау керек?")}</a>
        <a href="#df-talk">${tr("План выступления","Сөйлеу жоспары")}</a>
        <a href="#df-templates">${tr("Шаблоны","Үлгілер")}</a>
      </nav>
      ${criteria()}
      ${folder()}
      ${review()}
      ${talk()}
      ${templatesFor(C)}
    </div>`;
    app.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => {
      const text = copies[Number(b.dataset.copy)], label = b.textContent;
      const done = () => { b.textContent = tr("Скопировано ✓", "Көшірілді ✓"); setTimeout(() => { b.textContent = label; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => prompt("Ctrl+C", text));
      else prompt("Ctrl+C", text);
    }));
  }
  render();
  const cards = Array.from(app.querySelectorAll('.df-slide'));
  const toggle = app.querySelector('.df-toggle');
  function syncToggle() {
    toggle.textContent = cards.every(card => card.open)
      ? tr('Свернуть все','Барлығын жабу') : tr('Раскрыть все','Барлығын ашу');
  }
  cards.forEach(card => card.addEventListener('toggle', syncToggle));
  toggle.addEventListener('click', () => {
    const open = cards.some(card => !card.open);
    cards.forEach(card => { card.open = open; });
    syncToggle();
  });
  function followAnchor() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !target.matches('.df-slide, #df-templates')) return;
    target.open = true;
    target.scrollIntoView({block:'start'});
  }
  app.querySelectorAll('a[href^="#df-"]').forEach(link => link.addEventListener('click', () => {
    if (link.hash === location.hash) followAnchor();
  }));
  window.addEventListener('hashchange', followAnchor);
  followAnchor();
})();
