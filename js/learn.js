/* Уроки: список пар по этапам (#qa) и страница пары (#qa-5).
   Данные: js/learn/course.js и общий источник js/study-content.js. */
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
  const L = load("qc_lang", "ru") === "kz" ? "kz" : "ru";
  const LI = L === "kz" ? 1 : 0;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const UI = {
    ru: {
      title: "Уроки",
      pair: "Пара", stage: "Этап", soon: "Готовится", simple: "Просто", detailed: "Подробно",
      mode_hint: { s: "Объясняем без терминов, на примерах из жизни.", d: "Точные термины и шаблоны, как на работе." },
      gloss: "Словарь пары", gloss_btn: "📖 Словарь", gloss_note: "Нажми на подчёркнутое слово в тексте — оно подсветится здесь.",
      gloss_languages: "Языки перевода", gloss_ru: "Только RU", gloss_kz: "Только KZ", gloss_both: "RU + KZ",
      remember: "Запомни", quiz: "Проверь себя", right: "Верно!", wrong: "Не совсем.", more: "Подробнее",
      copy: "Скопировать", copied: "Скопировано", back: "← Все пары", prev: "← Пара", next: "Пара →",
      empty: "Эта пара ещё готовится. Пока можно открыть тему в", kb: "базе знаний", task: "Задание"
    },
    kz: {
      title: "Сабақтар",
      pair: "Сабақ", stage: "Кезең", soon: "Дайындалуда", simple: "Қарапайым", detailed: "Толық",
      mode_hint: { s: "Терминсіз, өмірден мысалдармен түсіндіреміз.", d: "Нақты терминдер мен үлгілер, жұмыстағыдай." },
      gloss: "Сабақ сөздігі", gloss_btn: "📖 Сөздік", gloss_note: "Мәтіндегі асты сызылған сөзді бас — ол осында белгіленеді.",
      gloss_languages: "Аударма тілдері", gloss_ru: "Тек RU", gloss_kz: "Тек KZ", gloss_both: "RU + KZ",
      remember: "Есте сақта", quiz: "Өзіңді тексер", right: "Дұрыс!", wrong: "Толық емес.", more: "Толығырақ",
      copy: "Көшіру", copied: "Көшірілді", back: "← Барлық сабақ", prev: "← Сабақ", next: "Сабақ →",
      empty: "Бұл сабақ әлі дайындалуда. Әзірге тақырыпты мына жерден ашуға болады:", kb: "білім қоры", task: "Тапсырма"
    }
  }[L];

  const C = window.LEARN_COURSES, P = window.LEARN_PAIRS || {};
  const app = document.getElementById("app");
  let mode = load("qc_learn_mode", "s") === "d" ? "d" : "s";
  // Режим пары по умолчанию — «Задачи».
  const startLevel = new URLSearchParams(location.search).get("level");
  let level = startLevel === "simple" || load("qc_learn_level", "full") === "simple" ? "simple" : "full";
  const savedGlossLanguages = load("qc_learn_gloss_languages", "both");
  let glossLanguages = ["ru", "kz", "both"].includes(savedGlossLanguages) ? savedGlossLanguages : "both";

  /* ---------- текст: абзацы, списки, таблицы, ``` / ```copy, **жирный**, [ссылка](url), [[слово@Term]] ---------- */
  function inline(s, m) {
    return esc(s)
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\[\[([^\]@]+)@([^\]]+)\]\]/g, (x, word, term) => m === "d"
        ? `<button type="button" class="ln-term" data-term="${term}">${word}</button>` : word)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (x, txt, href) => `<a href="${href}">${txt}</a>`);
  }
  // Задача из нескольких строк: обычные строки — абзацы, строки «1. …» подряд — нумерованные шаги.
  // Однострочная задача выводится как раньше.
  // «4.+ …» — шаг связан с шагом другой задачи (там берут или используют те же данные): номер зелёный, текст тот же.
  // Блок ```copy … ``` внутри задачи — текст для копирования (например, промпт для ИИ) с кнопкой «Скопировать».
  function taskHtml(s, m) {
    const lines = String(s || "").split(/\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) return inline(s, m);
    let html = "", steps = [], start = 1, last = 0;
    const flush = () => {
      if (!steps.length) return;
      html += `<ol class="ln-task-steps"${start > 1 ? ` start="${start}"` : ""}>${steps.map(t => `<li${t.link ? ' class="ln-step-link"' : ""}>${inline(t.text, m)}${t.subs.length ? `<ul class="ln-task-sub">${t.subs.map(x => `<li>${inline(x, m)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ol>`;
      steps = [];
    };
    let code = null;
    for (const line of lines) {
      if (line.startsWith("```")) {
        if (code) { html += `<div class="ln-code"><pre>${esc(code.lines.join("\n"))}</pre>${code.copy ? `<button type="button" class="btn btn-ghost ln-copy">${UI.copy}</button>` : ""}</div>`; code = null; }
        else { flush(); code = { copy: /```copy/.test(line), lines: [] }; }
        continue;
      }
      if (code) { code.lines.push(line); continue; }
      const step = line.match(/^(\d+)\.(\+?)\s+(.*)$/), sub = line.match(/^-\s+(.*)$/);
      // «- …» сразу после шага — подпункт этого шага
      if (sub && steps.length) { steps[steps.length - 1].subs.push(sub[1]); continue; }
      // нумерация не продолжается (1–3, потом снова 1 или 3) — это уже другой список
      if (step) { const num = Number(step[1]); if (steps.length && num !== last + 1) flush(); if (!steps.length) start = num; steps.push({ text: step[3], link: Boolean(step[2]), subs: [] }); last = num; }
      else { flush(); html += `<p class="ln-task-p">${inline(line, m)}</p>`; }
    }
    flush();
    return html;
  }
  function md(text, m) {
    const lines = String(text || "").split("\n");
    let html = "", i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (line.trim().startsWith("```")) {
        const copy = /```copy/.test(line), buf = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) buf.push(lines[i++]);
        i++;
        html += `<div class="ln-code"><pre>${esc(buf.join("\n"))}</pre>${copy ? `<button type="button" class="btn btn-ghost ln-copy">${UI.copy}</button>` : ""}</div>`;
      } else if (/^\s*\|/.test(line)) {
        const rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
        const cells = r => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(c => c.trim());
        const body = rows.filter(r => !/^\s*\|[\s:|-]+\|\s*$/.test(r));
        html += `<div class="ln-tablewrap"><table class="ln-table"><thead><tr>${cells(body[0]).map(c => `<th>${inline(c, m)}</th>`).join("")}</tr></thead><tbody>` +
          body.slice(1).map(r => `<tr>${cells(r).map(c => `<td>${inline(c, m)}</td>`).join("")}</tr>`).join("") + "</tbody></table></div>";
      } else if (/^\s*-\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*-\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*-\s+/, ""));
        html += `<ul>${items.map(x => `<li>${inline(x, m)}</li>`).join("")}</ul>`;
      } else if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+\.\s+/, ""));
        html += `<ol>${items.map(x => `<li>${inline(x, m)}</li>`).join("")}</ol>`;
      } else if (!line.trim()) {
        i++;
      } else {
        html += `<p>${inline(line, m)}</p>`;
        i++;
      }
    }
    return html;
  }

  const title = (k, n) => C[k].titles[n][LI];
  const stageOf = (k, n) => C[k].stages.find(s => n >= s.pairs[0] && n <= s.pairs[1]);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  /* ---------- список пар ---------- */
  function renderCourse(k) {
    window.LEARN_REFERENCE?.dispose();
    save("qc_learn_course", k);
    app.innerHTML = `
      <section class="wrap section ln">
        ${window.LESSON_ART?.defs || ''}
        <h1>${UI.title}</h1>
        ${Object.keys(C).length > 1 ? `<div class="ln-tabs">${Object.keys(C).map(c => `<a href="#${c}" class="${c === k ? "on" : ""}">${C[c].name[LI]}</a>`).join("")}</div>` : ""}
        ${C[k].stages.map(s => `
          <section class="ln-stage" aria-labelledby="stage-${s.n}">
            <div class="ln-stage-head">
              <span class="ln-stage-index">${UI.stage} <b>${s.n}</b></span>
              <h2 id="stage-${s.n}">${s.name[LI]}</h2>
              <span class="muted">${s.sub[LI]}</span>
            </div>
            <div class="ln-cards">${range(s.pairs[0], s.pairs[1]).map(n => {
              const d = P[`${k}-${n}`];
              return `<a class="ln-card ${d ? "" : "soon"}" href="#${k}-${n}">
                <span class="ln-card-top">
                  <span class="ln-card-n">${UI.pair} ${n}</span>
                  <strong>${title(k, n)}</strong>
                  <span class="ln-card-art" aria-hidden="true">${window.LESSON_ART?.icon(n) || ''}</span>
                </span>
                <span class="ln-card-foot">
                  <span>${d ? d.summary[LI] : UI.soon}</span>
                  <span class="ln-card-arrow" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></span>
                </span>
              </a>`;
            }).join("")}</div>
          </section>`).join("")}
      </section>`;
    window.scrollTo(0, 0);
  }

  /* ---------- страница пары ---------- */
  function bodyHtml(d, m) {
    const x = d[L];
    const secs = x.sections.map(s => {
      const more = s.more && s.more[m];
      if (s.optional && m === 's') return `<details class="ln-sec ln-more"><summary>${esc(s.h[m])}</summary>${md(s[m], m)}</details>`;
      return `<section class="ln-sec">
        <h2><span aria-hidden="true">${s.icon}</span> ${s.h[m]}</h2>
        ${md(s[m], m)}
        ${more ? `<details class="ln-more"><summary>${UI.more}: ${esc(more.t)}</summary>${md(more.body, m)}</details>` : ""}
      </section>`;
    }).join("");
    const quiz = x.quiz[m].map((q, qi) => `
      <div class="ln-q" data-q="${qi}">
        <p><b>${qi + 1}. ${esc(q[0])}</b></p>
        <div class="ln-opts">${q[1].map((o, oi) => `<button type="button" class="ln-opt" data-o="${oi}">${esc(o)}</button>`).join("")}</div>
        <p class="ln-fb" hidden></p>
      </div>`).join("");
    return `${secs}
      <div class="ln-remember"><b>${UI.remember}:</b> ${esc(x.remember[m])}</div>
      <section class="ln-sec"><h2><span aria-hidden="true">✅</span> ${UI.quiz}</h2>${quiz}</section>
      ${x.task ? `<p class="ln-task">📝 ${esc(x.task)}</p>` : ""}`;
  }

  function renderFirstLesson(d, head, nav) {
    const x = d[L], kz = L === "kz";
    const text = {
      learn: kz ? "Бүгін не үйренеміз" : "Что сегодня выучим",
      tasks: kz ? "Тапсырмалар" : "Задачи",
      prev: kz ? "Артқа" : "Назад",
      next: kz ? "Алға" : "Вперёд",
      prevLabel: kz ? "Алдыңғы мысал" : "Предыдущий пример",
      nextLabel: kz ? "Келесі мысал" : "Следующий пример",
      example: kz ? "Мысал" : "Пример",
      of: kz ? "/" : "из",
      copy: kz ? "Үлгіні көшіру" : "Скопировать шаблон",
      labels: x.exampleLabels || (kz ? ["Талап", "Не істедік", "Күтілетін нәтиже", "Нақты нәтиже", "Бұл нені білдіреді"]
        : ["Требование", "Что сделали", "Ожидаемый результат", "Фактический результат", "Что это значит"])
    };
    const templateAfter = x.templateAfter ?? 2;
    const openLinks = html => html.replace(/<a href="/g, '<a target="_blank" rel="noopener" href="');
    // необязательный заполненный образец сразу под полем работы
    const sample = x.sample ? `<div class="ln-sample"><p class="ln-sample-title"><strong>${esc(x.sample.title)}</strong></p>${x.sample.note ? `<p class="ln-sample-note">${esc(x.sample.note)}</p>` : ""}<div class="ln-code"><pre>${esc(x.sample.text)}</pre></div></div>` : "";
    app.innerHTML = `<div class="wrap section ln ln-first">
      ${head}
      <section class="ln-sec ln-first-learn" aria-labelledby="first-learn-title">
        <h2 id="first-learn-title">${text.learn}</h2>
        <p class="ln-first-intro">${esc(x.intro)}</p>
        ${x.explanation.map(p => md(p, "s")).join("")}
        ${x.image ? `<figure class="ln-figure"><img src="${esc(x.image.src)}" alt="${esc(x.image.alt)}" loading="lazy"><figcaption>${esc(x.image.caption)}</figcaption></figure>` : ""}
        <div class="ln-first-links">${x.links.map(([label, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`).join("")}</div>
        <p class="ln-example-note">${esc(x.exampleNote)}</p>
        <div class="ln-example">
          <div class="ln-example-bar"><span class="ln-example-count"></span><div class="ln-example-controls"><button type="button" class="ln-example-prev" aria-label="${text.prevLabel}"><span aria-hidden="true">←</span> ${text.prev}</button><button type="button" class="ln-example-next" aria-label="${text.nextLabel}">${text.next} <span aria-hidden="true">→</span></button></div></div>
          <div class="ln-example-content" aria-live="polite" aria-atomic="true"></div>
        </div>
      </section>
      <section class="ln-sec ln-first-tasks" aria-labelledby="first-tasks-title">
        <h2 id="first-tasks-title">${text.tasks}</h2>

        <ol>${x.tasks.map((step, i) => `<li>${openLinks(inline(step, "s"))}${i === templateAfter && x.practiceKind !== 'oral' ? (window.LEARN_PRACTICE ? window.LEARN_PRACTICE.render(x, L) : `<div class="ln-code"><pre>${esc(x.template)}</pre><button type="button" class="btn btn-ghost ln-copy">${text.copy}</button></div>`) + sample : ""}</li>`).join("")}</ol>
      </section>
      ${nav}
    </div>`;
    let exampleIndex = 0;
    const showExample = () => {
      const example = x.examples[exampleIndex];
      app.querySelector(".ln-example-count").textContent = `${text.example} ${exampleIndex + 1} ${text.of} ${x.examples.length}`;
      app.querySelector(".ln-example-content").innerHTML = `<h3>${esc(example[0])}</h3><dl>${example.slice(1).map((value, i) => `<div><dt>${text.labels[i]}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>`;
    };
    showExample();
    const moveExample = direction => {
      exampleIndex = (exampleIndex + direction + x.examples.length) % x.examples.length;
      showExample();
    };
    app.querySelector(".ln-example-prev").addEventListener("click", () => moveExample(-1));
    app.querySelector(".ln-example-next").addEventListener("click", () => moveExample(1));
    wireBody(app);
    if (x.practiceKind !== 'oral') window.LEARN_PRACTICE?.bind(app, x, L, location.hash.slice(1));
  }

  // Переключатель «Задачи / Объяснение» над парой.
  function levelBar() {
    const kz = L === "kz";
    const hint = location.hash === "#qa-26" ? (kz ? "Әр студентке 3 минут көрсетілім және 2 минут сұрақ беріледі." : "На каждого студента — 3 минуты показа и 2 минуты вопросов.") : level === "simple"
      ? (kz ? "Тақырыпты түсін: не үйренеміз, терминдер, тапсырманы қалай орындау және үлгі. Содан кейін «Тапсырмаларға» өт." : "Разберись: что изучаем, термины, как делать задачу и образец. Потом переходи к «Задачам».")
      : (kz ? "Сабақ тапсырмалары: сабақ соңына дейін орында және тапсыр, содан кейін ментордың алдында бір минутта өзің түсіндір." : "Задачи пары: сделай и сдай до конца пары, потом объясни ментору за минуту своими словами.");
    return `<div class="ln-level-bar"><div class="ln-mode ln-level" role="group" aria-label="${kz ? "Сабақ режимі" : "Режим пары"}">
      <button type="button" data-level="full" class="${level === "full" ? "on" : ""}" aria-pressed="${level === "full"}">✅ ${kz ? "Тапсырмалар" : "Задачи"}</button>
      <button type="button" data-level="simple" class="${level === "simple" ? "on" : ""}" aria-pressed="${level === "simple"}">📖 ${kz ? "Түсіндіру" : "Объяснение"}</button>
    </div><p class="ln-level-hint">${hint}</p></div>`;
  }

  function lessonStory(story, route) {
    const scenes = window.LEARN_STORIES;
    const intro = scenes?.stories[route]?.[L];
    if (intro) {
      return `<section class="ln-sec ln-story" aria-labelledby="story-title">
        <div class="ln-story-art">${scenes.draw(route,L)}</div>
        <div>
          <h2 id="story-title">${esc(intro.title)}</h2>
          <p>${esc(intro.body)}</p>
          <p><strong>${esc(intro.tip)}</strong></p>
          <details class="ln-guided-sample">
            <summary>${L === "kz" ? "Жазба үлгісін көру" : "Как записать результат"}</summary>
            <p class="ln-story-record">${esc(intro.example)}</p>
          </details>
        </div>
      </section>`;
    }
    if (!story) return "";
    const src = `img/lessons/${route}-bakery`;
    const card = `${src}-${L}.webp`;
    return `<section class="ln-sec ln-story" aria-labelledby="story-title">
      <a class="ln-story-picture" href="${card}" target="_blank" rel="noopener" tabindex="-1">
        <img src="${src}.webp" width="1080" height="720" alt="${esc(story.alt)}">
      </a>
      <div>
        <h2 id="story-title">${esc(story.title)}</h2>
        <p>${esc(story.body)}</p>
        <p><strong>${esc(story.tip)}</strong></p>
        <a class="ln-story-link" href="${card}" target="_blank" rel="noopener">${esc(story.link)} ↗</a>
      </div>
    </section>`;
  }

  // Пара в двух уровнях: несколько равноценных вариантов задачи на выбор; продвинутый уровень добавляет термины, «почему так» и 4 вопроса.
  function renderTwoLevel(d, head, nav, route) {
    const x = d[L], kz = L === "kz", full = level === "full";
    const variants = Array.isArray(x.variants) && x.variants.length ? x.variants : null;
    const savedVar = Number(load(`qc_learn_variant_${route}`, 0));
    const vIdx = variants ? (Number.isInteger(savedVar) && savedVar >= 0 && savedVar < variants.length ? savedVar : 0) : 0;
    const current = variants ? variants[vIdx] : x;
    const taskText = current.task ?? x.task;
    const stepsList = current.steps ?? (!variants ? x.steps : undefined);
    const optionsList = current.options ?? (!variants ? x.options : undefined);
    const promptText = current.prompt !== undefined ? current.prompt : x.prompt;
    const tplText = current.template ?? x.template;
    // 20 вариантов (по одному на студента) — компактная сетка номеров: вариант = номер в списке группы
    const many = variants && variants.length > 6;
    const variantBar = many ? `<div class="ln-variant-bar"><span class="ln-variant-label">${kz ? "Нұсқаң — топ тізіміндегі нөмірің:" : "Твой вариант — твой номер в списке группы:"}</span><div class="ln-variants ln-variants-many" role="group" aria-label="${kz ? "Тапсырма нұсқасы" : "Вариант задачи"}">${variants.map((v, i) => `<button type="button" data-variant="${i}" class="ln-variant-btn${i === vIdx ? " on" : ""}" aria-pressed="${i === vIdx}" title="${esc(v.title)}">${i + 1}</button>`).join("")}</div><p class="ln-variant-current">${esc(current.title)}</p></div>`
      : variants ? `<div class="ln-variant-bar"><span class="ln-variant-label">${kz ? "Бір нұсқаны таңда (деңгейлері бірдей):" : "Выбери один вариант задачи (все одного уровня):"}</span><div class="ln-variants" role="group" aria-label="${kz ? "Тапсырма нұсқасы" : "Вариант задачи"}">${variants.map((v, i) => `<button type="button" data-variant="${i}" class="ln-variant-btn${i === vIdx ? " on" : ""}" aria-pressed="${i === vIdx}">${esc(v.title || ((kz ? "Нұсқа " : "Вариант ") + (i + 1)))}</button>`).join("")}</div></div>` : "";
    const gallery = window.LEARN_GALLERY?.render(route, L) || '';
    const openLinks = html => html.replace(/<a href="/g, '<a target="_blank" rel="noopener" href="');
    const linkRow = links => `<div class="ln-first-links">${links.map(([label, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`).join("")}</div>`;
    const kbLinks = x.links.filter(([, href]) => href.startsWith("kb.html#")), siteLinks = x.links.filter(([, href]) => !href.startsWith("kb.html#"));
    const list = stepsList ? `<ol class="ln-simple-list">${stepsList.map((s,i) => `<li>${openLinks(inline(s, "s"))}${window.LEARN_GALLERY?.taskExamples?.(route,L,i+1) || ""}</li>`).join("")}</ol>`
      : optionsList ? `<ul class="ln-simple-list">${optionsList.map(s => `<li>${openLinks(inline(s, "s"))}</li>`).join("")}</ul>` : "";
    const more = !x.case || full ? `<div class="ln-level-more"><p class="ln-level-more-title">✅ ${kz ? "Тапсырмаға қажет" : "Нужно для задач"}</p>
        <h3>${kz ? "Терминдер" : "Термины"}</h3><ul>${x.terms.map(([term, en, meaning]) => `<li><b>${esc(term)}</b> (${esc(en)}) — ${openLinks(inline(meaning, "s"))}</li>`).join("")}</ul>
        <h3>${kz ? "Неге солай" : "Почему так"}</h3><ul>${x.why.map(w => `<li>${openLinks(inline(w, "s"))}</li>`).join("")}</ul>
        ${kbLinks.length ? linkRow(kbLinks) : ""}</div>` : "";
    const ai = promptText ? `<div class="ln-ai"><p><strong>${kz ? "ЖИ-ге промпт" : "Промпт для ИИ"}</strong> — ${kz ? "кез келген тегін ЖИ-чатқа қой. ЖИ қателесуі мүмкін: жауапты іске қосып тексер." : "вставь в любой бесплатный ИИ-чат. ИИ может ошибиться: проверь ответ запуском."}</p><div class="ln-code"><pre>${esc(promptText)}</pre><button type="button" class="btn btn-ghost ln-copy">${kz ? "Промптты көшіру" : "Скопировать промпт"}</button></div></div>` : "";
    const levelHeader = full ? (kz ? "Режим: тапсырмалар" : "Режим: задачи") : (kz ? "Режим: түсіндіру" : "Режим: объяснение");
    const variantHeader = variants ? ` · ${current.title || ((kz ? "Нұсқа " : "Вариант ") + (vIdx + 1))}` : "";
    // черновик каждого варианта хранится отдельно; вопросы «почему» общие для всех вариантов пары
    const work = {
      template: tplText, draftVersion: d.draftVersion,
      variantIndex: variants ? vIdx : undefined,
      templateHints: [...(tplText + "\n" + x.whyTemplate).matchAll(/\([^()\n]+\)/g)].map(m => m[0]),
      extraTemplate: full ? x.whyTemplate : undefined,
      extraLabel: kz ? "4 сұраққа өз сөзіңмен жауап бер" : "Ответь на 4 вопроса своими словами",
      workHeader: levelHeader + variantHeader
    };
    // пары со скриншотами (8–13): данные — скриншотами в ветку по ходу задач, в шаблоне только выводы
    const shots = /^(Скриншоты в ветке|Тармақтағы скриншоттар): /m.test(tplText || "");
    const guide = route === "qa-16" ? x.continuation : x.guide;
    const submit = x.continuation ? (kz
      ? "Екі сабақтың жұмысын бір үлгіде сақта. Үш тапсырма дайын болғанда **«Жұмысты көшіру»** түймесін басып, толық жұмысты [Discord](https://discord.com/channels/1559176798489673840) → work-chat → «Сдать работу» арқылы өз тармағыңа жібер. Кейсті бөлек тапсыр."
      : "Сохрани работу обеих пар в одном шаблоне. Когда готовы все три задачи, нажми **«Скопировать работу»** и отправь весь текст в свою ветку через [Discord](https://discord.com/channels/1559176798489673840) → work-chat → «Сдать работу». Кейс сдай отдельно.")
      : shots ? (kz
      ? `Дайын ба? Скриншоттар өз тармағыңда тұр. **«Жұмысты көшіру»** бас → [Discord](https://discord.com/channels/1559176798489673840) → өз тобың → **work-chat** → **«Сдать работу»** → қорытындыларды өз тармағыңа қойып, жібер. [Жіберу қадамдары](kb.html#start-here)`
      : `Готово? Скриншоты уже в твоей ветке. Нажми **«Скопировать работу»** → [Discord](https://discord.com/channels/1559176798489673840) → своя группа → **work-chat** → **«Сдать работу»** → вставь выводы в свою ветку и отправь. [Как отправить по шагам](kb.html#start-here)`)
      : kz
      ? `Дайын ба? **«Жұмысты көшіру»** бас → [Discord](https://discord.com/channels/1559176798489673840) → өз тобың → **work-chat** → **«Сдать работу»** → өз тармағыңа қойып, жібер. [Жіберу қадамдары](kb.html#start-here)`
      : `Готово? Нажми **«Скопировать работу»** → [Discord](https://discord.com/channels/1559176798489673840) → своя группа → **work-chat** → **«Сдать работу»** → вставь в свою ветку и отправь. [Как отправить по шагам](kb.html#start-here)`;
    // Пара нового формата (есть кейс): «Задачи» — только 3 задачи, кейс и сдача; «Объяснение» — теория, термины, шаги и образец, без сдачи.
    if (x.case) {
      const c = x.case, tasksList = current.tasks || [];
      // При смене формата оставляем старую работу доступной для чтения в её варианте.
      const oldDraft = d.previousDraftVersion && load(`qaPortal.lessonDraft.k1-20261027.${route}.${L}.${d.previousDraftVersion}`, null);
      const oldText = oldDraft?.variants?.[vIdx] ?? (!oldDraft?.variants && vIdx === 0 ? oldDraft?.text : null);
      const previous = oldText ? `<details class="ln-guided-sample ln-previous-draft">
        <summary>${kz ? "Бұрынғы үлгідегі жұмысымды көру" : "Открыть мой черновик по старому шаблону"}</summary>
        <div class="ln-code"><pre>${esc([oldText, oldDraft.extra].filter(Boolean).join("\n\n"))}</pre></div></details>` : "";
      work.extraTemplate = undefined; // вопросов «почему» в новом формате нет: проверка — устная минута
      // пары 10–13 (Bruno): ссылка на страницу, где видно, что лежит на учебном сервере у студента
      const apiPair = (route.match(/^qa-(1[0-3])$/) || [])[1];
      const apiState = apiPair ? `<p class="ln-api-state">👀 ${kz
        ? `Сервердегі деректеріңмен qala coffe дүкенің — <a href="home.html?version=1.5&api=${apiPair}" target="_blank" rel="noopener">ашу ↗</a>: Bruno-дағы сұраныстарыңмен өзгерткеннің бәрі онда бірден көрінеді. Алғаш рет — профиліңе кір: <a href="api-state.html?pair=${apiPair}&v=${vIdx + 1}" target="_blank" rel="noopener">кілт пен профиль ↗</a>. Қате келіп, себебі түсініксіз болса — алдымен дүкенге қара.`
        : `Твой магазин qala coffe с данными с сервера — <a href="home.html?version=1.5&api=${apiPair}" target="_blank" rel="noopener">открыть ↗</a>: всё, что ты меняешь запросами из Bruno, сразу видно в нём. В первый раз войди в профиль: <a href="api-state.html?pair=${apiPair}&v=${vIdx + 1}" target="_blank" rel="noopener">ключ и профиль ↗</a>. Пришла ошибка и непонятно почему — сначала посмотри в магазин.`}</p>` : "";
      const jump = (to, label) => `<button type="button" class="btn btn-ghost ln-level-jump" data-level="${to}">${label}</button>`;
      const caseRules = kz
        ? ["Кейсті ментор жариялағанда бастайсың — барлығы бір уақытта.", "Сұрақтарды ментордың өзіне чатта жеке қой: тапсырыс берушіден сұрағандай шарттарды, деректерді және ережелерді білуге болады. «Бұл баг па?» немесе «осылай дұрыс па?» деп сұрауға болмайды.", "Бір рет тапсырасың — сабақ тармағына **«Кейс»** белгісімен бөлек хабарлама етіп. Жібергеннен кейін түзетулер қабылданбайды."]
        : ["Кейс начинаешь, когда ментор объявит его, — все одновременно.", "Вопросы — лично ментору в чате: как у заказчика, можно узнать условия, данные и правила. Спрашивать «это баг?» или «так правильно?» нельзя.", "Сдаёшь один раз — отдельным сообщением в ветку пары с пометкой **«Кейс»**. Правки после отправки не принимаются."];
      const body = full ? `
      <section class="ln-sec ln-first-tasks" aria-labelledby="level-task-title">
        <h2 id="level-task-title">${kz ? "Сабақ тапсырмалары" : "Задачи пары"}: ${esc(x.topic)}</h2>
        ${guide ? `<p class="ln-goal"><strong>${esc(guide.start)}</strong></p>` : ""}
        <p class="ln-sample-note">${kz ? "Қалай жасау түсініксіз бе?" : "Не понятно, как делать?"} ${jump("simple", kz ? "📖 Түсіндіруді аш" : "📖 Открой «Объяснение»")}</p>
        ${variantBar}
        ${apiState}
        <ol class="ln-simple-list">${tasksList.map((s,i) => `<li>${openLinks(taskHtml(s, "s"))}${window.LEARN_GALLERY?.taskExamples?.(route,L,i+1) || ""}</li>`).join("")}</ol>
        ${linkRow(siteLinks)}
        ${ai}
        ${guide ? `<details class="ln-guided-sample"><summary>${kz ? "Толтырылған үлгіні көру" : "Посмотреть заполненный образец"}</summary>
        <p class="ln-sample-note">${esc(x.sample.note)}</p>
        <div class="ln-code"><pre>${esc(x.sample.text)}</pre></div></details>
        <p class="ln-check">${esc(guide.check)} <a href="kb.html#${esc(guide.article)}" target="_blank" rel="noopener">${kz ? "Білім базасында оқу" : "Разбор в базе знаний"} ↗</a></p>` : x.sampleInTasks ? `<h3>${shots ? (kz ? "Дайын жұмыс мысалы" : "Пример готовой работы") : (kz ? "Толтыру мысалы" : "Пример заполнения")}</h3>
        <p class="ln-sample-note">${esc(x.sample.note)}</p>
        <div class="ln-code"><pre>${esc(x.sample.text)}</pre></div>
        <h3>${shots ? (kz ? "Сенің жұмысың — әр тапсырмаға қорытынды" : "Твоя работа — вывод по каждой задаче") : (kz ? "Сенің жұмысың — бос үлгіні толтыр" : "Твоя работа — заполни пустой шаблон")}</h3>` : ""}
        ${previous}
        ${window.LEARN_PRACTICE ? window.LEARN_PRACTICE.render(work, L) : `<div class="ln-code"><pre>${esc(tplText)}</pre></div>`}
        <p class="ln-simple-submit">${openLinks(inline(submit, "s"))}</p>
      </section>
      <section class="ln-sec ln-case" aria-labelledby="level-case-title">
        <h2 id="level-case-title">${kz ? "Сабақ кейсі" : "Кейс пары"}: ${esc(c.title)}</h2>
        ${c.situation.map(p => openLinks(md(p, "s"))).join("")}
        <p><strong>${kz ? "Тапсыру керек" : "Сдать"}:</strong> ${openLinks(inline(c.submit, "s"))}</p>
        <div class="ln-ai"><ul class="ln-simple-list">${caseRules.map(r => `<li>${inline(r, "s")}</li>`).join("")}</ul></div>
        <div class="ln-code"><pre>${esc(c.template)}</pre><button type="button" class="btn btn-ghost ln-copy">${kz ? "Кейс үлгісін көшіру" : "Скопировать шаблон кейса"}</button></div>
      </section>` : `
        ${x.continuation ? `<p class="ln-goal"><strong>${esc(guide.start)}</strong></p>` : ""}
        ${lessonStory(x.story, route)}
      <section class="ln-sec ln-first-learn" aria-labelledby="level-learn-title">
        <h2 id="level-learn-title">${kz ? "Бүгін үйренеміз" : "Сегодня изучаем"}: ${esc(x.topic)}</h2>
        ${x.learn.map(p => openLinks(md(p, "s"))).join("")}
        ${gallery || (x.image ? `<figure class="ln-figure"><img src="${esc(x.image.src)}" alt="${esc(x.image.alt)}" loading="lazy"><figcaption>${esc(x.image.caption)}</figcaption></figure>` : "")}
        <h3>${kz ? "Терминдер" : "Термины"}</h3><ul>${x.terms.map(([term, en, meaning]) => `<li><b>${esc(term)}</b> (${esc(en)}) — ${openLinks(inline(meaning, "s"))}</li>`).join("")}</ul>
        <h3>${kz ? "Неге солай" : "Почему так"}</h3><ul>${x.why.map(w => `<li>${openLinks(inline(w, "s"))}</li>`).join("")}</ul>
        <h3>${kz ? "Тапсырмаларды қалай орындау" : "Как делать задачи"}</h3>
        ${variantBar}
        ${list}
        ${linkRow(x.links)}
        <h3>${kz ? "Былай жасалады" : "Делается вот так"}</h3>
        <p class="ln-sample-note">${esc(x.sample.note)}</p>
        <div class="ln-code"><pre>${esc(x.sample.text)}</pre></div>
        <p class="ln-sample-note">${kz ? "Енді өз нұсқаңды орындап көр." : "Теперь попробуй выполнить свой вариант."} ${jump("full", kz ? "✅ Тапсырмаларға" : "✅ К задачам")}</p>
      </section>`;
      app.innerHTML = `<div class="wrap section ln ln-first ln-two-level">${head}${body}${nav}</div>`;
      window.LEARN_MENTOR?.mount(app, route, variants ? vIdx + 1 : 0);
      wireBody(app);
      if (!full) window.LEARN_GALLERY?.bind(app, route, L);
      if (full) window.LEARN_PRACTICE?.bind(app, work, L, d.draftRoute || location.hash.slice(1));
      return;
    }
    app.innerHTML = `<div class="wrap section ln ln-first ln-two-level">
      ${head}
      ${Number(route.slice(3)) >= 21 ? `<p class="ln-goal">${kz ? "21–24 сабақта жобаны аяқтасаң, 25–26 сабақта жаттық. Алты сабақ та қажет болса, курстан кейін жаттық." : "Можно завершить проект за пары 21–24 и репетировать на 25–26. Если нужны все шесть пар, репетируй после курса."} <a href="defense.html" target="_blank" rel="noopener">${kz ? "Қорғау" : "Защита"} ↗</a></p>` : ""}
      ${!full ? `
      <section class="ln-sec ln-first-learn" aria-labelledby="level-learn-title">
        <h2 id="level-learn-title">${kz ? "Бүгін үйренеміз" : "Сегодня изучаем"}: ${esc(x.topic)}</h2>
        ${x.learn.map(p => openLinks(md(p, "s"))).join("")}
        ${gallery || (x.image ? `<figure class="ln-figure"><img src="${esc(x.image.src)}" alt="${esc(x.image.alt)}" loading="lazy"><figcaption>${esc(x.image.caption)}</figcaption></figure>` : "")}
        ${more}
        <h3>${kz ? "Былай жасалады" : "Делается вот так"}</h3>
        <p class="ln-sample-note">${esc(x.sample.note)}</p>
        <div class="ln-code"><pre>${esc(x.sample.text)}</pre></div>
        <button type="button" class="btn btn-ghost ln-level-jump" data-level="full">${kz ? "Тапсырмаларға" : "К задачам"}</button>
      </section>` : `
      <section class="ln-sec ln-first-tasks" aria-labelledby="level-task-title">
        <h2 id="level-task-title">${kz ? "Тапсырма" : "Задача"}</h2>
        <p class="ln-goal"><strong>${esc(guide.start)}</strong></p>
        ${variantBar}
        <p>${openLinks(inline(taskText, "s"))}</p>
        ${list}
        ${linkRow(siteLinks)}
        ${ai}
        <details class="ln-guided-sample"><summary>${kz ? "Толтырылған үлгіні көру" : "Посмотреть заполненный образец"}</summary>
        <p class="ln-sample-note">${esc(x.sample.note)}</p>
        <div class="ln-code"><pre>${esc(x.sample.text)}</pre></div></details>
        <p class="ln-check">${esc(guide.check)} <a href="kb.html#${esc(guide.article)}" target="_blank" rel="noopener">${kz ? "Білім базасында оқу" : "Разбор в базе знаний"} ↗</a></p>
        <details class="ln-guided-sample"><summary>${kz ? "Таза үлгі · нобай өзгермейді" : "Чистый шаблон · черновик сохранится"}</summary>
          <div class="ln-code"><pre>${esc(tplText)}</pre><button type="button" class="btn btn-ghost ln-copy">${kz ? "Үлгіні көшіру" : "Скопировать шаблон"}</button></div>
        </details>
        ${window.LEARN_PRACTICE ? window.LEARN_PRACTICE.render(work, L) : `<div class="ln-code"><pre>${esc(tplText)}</pre></div>`}
        <p class="ln-simple-submit">${openLinks(inline(submit, "s"))}</p>

      </section>`}
      ${nav}
    </div>`;
    window.LEARN_MENTOR?.mount(app, route, variants ? vIdx + 1 : 0);
    wireBody(app);
    window.LEARN_GALLERY?.bind(app, route, L);
    if (full) window.LEARN_PRACTICE?.bind(app, work, L, d.draftRoute || location.hash.slice(1));
  }

  function renderPair(k, n, keepScroll) {
    window.LEARN_REFERENCE?.dispose();
    const d = P[`${k}-${n}`];
    const st = stageOf(k, n);
    const last = C[k].stages[C[k].stages.length - 1].pairs[1];
    const nav = `<div class="ln-nav">
      ${n > 1 ? `<a class="btn btn-ghost" href="#${k}-${n - 1}">${UI.prev} ${n - 1}</a>` : "<span></span>"}
      <a class="btn btn-ghost" href="#${k}">${UI.back}</a>
      ${n < last ? `<a class="btn btn-ghost" href="#${k}-${n + 1}">${UI.next} ${n + 1}</a>` : "<span></span>"}</div>`;
    const head = `<div class="ln-crumbs"><a href="#${k}">${C[k].name[LI]}</a> › ${UI.stage} ${st.n} · ${st.name[LI]}</div>
      <h1><span class="ln-h-n">${UI.pair} ${n}</span> ${title(k, n)}</h1>`;
    if (!d) {
      app.innerHTML = `<section class="wrap section ln">${head}
        <p class="ln-empty">${UI.empty} <a href="kb.html">${UI.kb}</a>.</p>${nav}</section>`;
      window.scrollTo(0, 0);
      return;
    }
    if (d.format === "orientation") {
      window.LEARN_ORIENTATION(app, d[L], L, head, nav, inline);
      window.scrollTo(0, 0);
      return;
    }
    if (d.format === "two-level") {
      // слот «Ответы для ментора» — в самом верху пары, под заголовком; заполняет mentor-answers.js только для админа
      renderTwoLevel(d, head + `<div data-mentor-slot></div>` + levelBar(), nav, `${k}-${n}`);
      app.querySelectorAll("[data-level]").forEach(b => b.addEventListener("click", () => {
        if (b.dataset.level === level) return;
        level = b.dataset.level;
        save("qc_learn_level", level);
        renderPair(k, n, !b.classList.contains("ln-level-jump"));
      }));
      app.querySelectorAll("[data-variant]").forEach(b => b.addEventListener("click", () => {
        const nextIdx = Number(b.dataset.variant);
        save(`qc_learn_variant_${k}-${n}`, nextIdx);
        renderPair(k, n, true);
      }));
      window.LEARN_REFERENCE?.mount(app, d, `${k}-${n}`, L);
      if (!keepScroll) window.scrollTo(0, 0);
      return;
    }
    if (d.format === "guided-first-lesson") {
      renderFirstLesson(d, head, nav);
      window.LEARN_REFERENCE?.mount(app, d, `${k}-${n}`, L);
      window.scrollTo(0, 0);
      return;
    }
    if (d.format === "simple-course") {
      renderSimpleLesson(d, head, nav);
      window.LEARN_REFERENCE?.mount(app, d, `${k}-${n}`, L);
      window.scrollTo(0, 0);
      return;
    }
    app.innerHTML = `
      <section class="wrap section ln">
        ${head}
        <div class="ln-bar">
          <div class="ln-mode" role="group">
            <button type="button" data-m="s" class="${mode === "s" ? "on" : ""}">🙂 ${UI.simple}</button>
            <button type="button" data-m="d" class="${mode === "d" ? "on" : ""}">🎓 ${UI.detailed}</button>
          </div>
          <span class="muted ln-mode-hint">${UI.mode_hint[mode]}</span>
          <button type="button" class="btn btn-ghost ln-gloss-btn">${UI.gloss_btn}</button>
        </div>
        <div class="ln-layout">
          <div class="ln-viewport"><div class="ln-body">${bodyHtml(d, mode)}</div></div>
          <aside class="ln-gloss">
            <div class="ln-gloss-head">
              <h2>${UI.gloss}</h2>
              <select class="ln-gloss-languages" aria-label="${UI.gloss_languages}">
                ${[["ru", UI.gloss_ru], ["kz", UI.gloss_kz], ["both", UI.gloss_both]].map(([value, label]) => `<option value="${value}"${glossLanguages === value ? " selected" : ""}>${label}</option>`).join("")}
              </select>
            </div>
            <p class="muted ln-gloss-note">${UI.gloss_note}</p>
            ${d.glossary.map(g => `<div class="ln-g" data-term="${esc(g[0])}">
              <b>${esc(g[0])}</b> ${g[1] ? `<span class="ln-pron">[${esc(g[1])}]</span>` : ''}
              <span data-gloss-lang="ru"${glossLanguages === "kz" ? " hidden" : ""}><i>RU</i> ${esc(g[2])}</span><span data-gloss-lang="kz"${glossLanguages === "ru" ? " hidden" : ""}><i>KZ</i> ${esc(g[3])}</span></div>`).join("")}
          </aside>
        </div>
        ${nav}
      </section>`;
    wirePair(d);
    window.scrollTo(0, 0);
  }

  function renderSimpleLesson(d, head, nav) {
    const content = window.STUDY_CONTENT, x = d[L], tr = (ru, kz) => L === 'kz' ? kz : ru;
    const topic = id => content.topics.find(t => t.id === id);
    const destination = d.kind === 'api' ? `home.html?version=${d.version}` : `menu.html?version=${d.version}`;
    const template = {case:'test-case',bug:'bug-report',checklist:'checklist',api:'api-test-design',auto:'playwright-basics',record:'qa-report'}[d.kind];
    const taskFormat = ['case','bug','checklist','api'].includes(d.kind) ? `<p class="ln-format-link"><a href="kb.html#${template}" target="_blank" rel="noopener">${tr('Открыть шаблон и объяснение полей', 'Үлгі мен өріс түсіндіруін ашу')} ↗</a></p>` : '';
    const submission = d.kind === 'record' ? tr('Запиши короткие ответы по трём пунктам и версию сайта.', 'Үш пунктке қысқа жауап пен сайт нұсқасын жаз.') : d.kind === 'auto' ? tr('Сохрани код, результат запуска или причину Blocked и короткий вывод.', 'Код, орындау нәтижесі не Blocked себебін, қысқа қорытындыны сақта.') : tr('Оформи результат по шаблону ниже. Необязательные поля без нужды удали.', 'Нәтижені төмендегі үлгімен жаз. Қажетсіз міндетті емес өрісті алып таста.');
    app.innerHTML = `<div class="wrap section ln ln-first ln-simple-course">${head}
      <section class="ln-sec" aria-labelledby="simple-learn"><h2 id="simple-learn">${tr('Что сегодня выучим','Бүгін не үйренеміз')}</h2>
        <p class="ln-first-intro">${esc(x.intro)}</p>
        <p class="ln-topic-hint">${tr('Нажми на каждую тему: прочитай объяснение и посмотри пример. По синей ссылке — разбор и частые ошибки. Примеры — учебные ситуации.', 'Әр тақырыпты бас: түсіндіру мен мысалды оқы. Көк сілтемеде талдау мен жиі қателер бар. Мысалдар — оқу жағдайлары.')}</p>
        <div class="ln-topic-choices" role="group" aria-label="${tr('Темы пары','Сабақ тақырыптары')}">${d.topics.map((id,i)=>`<button type="button" data-study-topic="${esc(id)}" aria-pressed="${i===0}">${esc(topic(id)[L].title)}</button>`).join('')}</div>
        <div class="ln-topic-content"></div>
        <div class="ln-example"><div class="ln-example-bar"><span class="ln-example-count"></span><div class="ln-example-controls"><button type="button" class="ln-example-prev" aria-label="${tr('Предыдущий пример','Алдыңғы мысал')}">← ${tr('Назад','Артқа')}</button><button type="button" class="ln-example-next" aria-label="${tr('Следующий пример','Келесі мысал')}">${tr('Вперёд','Алға')} →</button></div></div><div class="ln-example-content" aria-live="polite" aria-atomic="true"></div></div>
      </section>
      <section class="ln-sec ln-first-tasks" aria-labelledby="simple-tasks"><h2 id="simple-tasks">${tr('Задачи','Тапсырмалар')}</h2>
        <p><a class="ln-work-link" href="${destination}" target="_blank" rel="noopener">${tr('Открыть рабочую страницу','Жұмыс бетін ашу')} · ${esc(d.version)} ↗</a> · <a href="menu.html?req=1&version=${d.version}" target="_blank" rel="noopener">${tr('Требования','Талаптар')}</a></p>
        <ol>${x.tasks.map(t=>`<li>${inline(t,'s')}</li>`).join('')}<li>${submission} ${tr('Отправь в свою ветку','Өз тармағыңа жібер')} <a href="https://discord.com/channels/1559176798489673840" target="_blank" rel="noopener">Discord</a>: work-chat → «Сдать работу» → ${tr('ссылка бота','бот сілтемесі')}. <a href="kb.html#start-here" target="_blank" rel="noopener">${tr('Как отправить по шагам','Жіберу қадамдары')} ↗</a></li></ol>${taskFormat}
      </section>${nav}</div>`;
    let selected=d.topics[0], index=0;
    function example() {
      const rows=content.examples[selected], row=rows[index][L];
      app.querySelector('.ln-example-count').textContent=`${tr('Пример','Мысал')} ${index+1} ${tr('из','/')} ${rows.length}`;
      app.querySelector('.ln-example-content').innerHTML=`<h3>${esc(row[0])}</h3><p>${inline(row[1],'s')}</p><p class="ln-example-meaning">${inline(row[2],'s')}</p>`;
    }
    function explain() {
      const t=topic(selected), words=(t.terms||[]).map(w=>w[0]).filter(Boolean).slice(0,3).join(' · ');
      app.querySelector('.ln-topic-content').innerHTML=`<p class="ln-topic-en">${esc(words)}</p><p>${inline(t[L].short,'s')}</p><a class="ln-kb-link" href="kb.html#${esc(selected)}" target="_blank" rel="noopener">${tr('Объяснение, примеры и частые ошибки','Түсіндіру, мысалдар және жиі қателер')} ↗</a>`;
      app.querySelectorAll('[data-study-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studyTopic===selected)));
      example();
    }
    app.querySelectorAll('[data-study-topic]').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.studyTopic;index=0;explain();}));
    for(const [selector,direction] of [['.ln-example-prev',-1],['.ln-example-next',1]])app.querySelector(selector).addEventListener('click',()=>{index=(index+direction+content.examples[selected].length)%content.examples[selected].length;example();});
    explain();
  }

  function wireBody(root) {
    root.querySelectorAll(".ln-copy").forEach(b => b.addEventListener("click", () => {
      const text = b.parentElement.querySelector("pre").textContent;
      const label = b.dataset.copyLabel || (b.dataset.copyLabel = b.textContent);
      const done = () => { b.textContent = UI.copied; setTimeout(() => { b.textContent = label; }, 1500); };
      const manual = () => prompt(L === "kz" ? "Мәтінді қолмен көшір: Ctrl+C" : "Скопируй текст вручную: Ctrl+C", text);
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, manual); else manual();
    }));
    root.querySelectorAll(".ln-q").forEach(q => q.querySelectorAll(".ln-opt").forEach(o => o.addEventListener("click", () => {
      const data = q.__data;
      const ok = Number(o.dataset.o) === data[2];
      q.querySelectorAll(".ln-opt").forEach(x => x.classList.remove("ok", "bad"));
      o.classList.add(ok ? "ok" : "bad");
      const fb = q.querySelector(".ln-fb");
      fb.hidden = false;
      fb.className = "ln-fb " + (ok ? "ok" : "bad");
      fb.textContent = (ok ? UI.right + " " : UI.wrong + " ") + data[3];
    })));
    root.querySelectorAll(".ln-term").forEach(t => t.addEventListener("click", () => {
      const g = document.querySelector(`.ln-g[data-term="${CSS.escape(t.dataset.term)}"]`);
      if (!g) return;
      const aside = document.querySelector(".ln-gloss");
      if (getComputedStyle(aside).position !== "sticky") aside.classList.add("open");
      g.scrollIntoView({ block: "nearest", behavior: "smooth" });
      g.classList.remove("flash");
      void g.offsetWidth;
      g.classList.add("flash");
    }));
  }

  function wirePair(d) {
    const vp = document.querySelector(".ln-viewport");
    document.querySelector(".ln-gloss-languages").addEventListener("change", e => {
      glossLanguages = e.target.value;
      save("qc_learn_gloss_languages", glossLanguages);
      document.querySelectorAll("[data-gloss-lang]").forEach(row => {
        row.hidden = glossLanguages !== "both" && row.dataset.glossLang !== glossLanguages;
      });
    });
    const attachQuiz = () => document.querySelectorAll(".ln-q").forEach(q => { q.__data = d[L].quiz[mode][Number(q.dataset.q)]; });
    attachQuiz();
    wireBody(vp);
    document.querySelector(".ln-gloss-btn").addEventListener("click", () => document.querySelector(".ln-gloss").classList.toggle("open"));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let busy = false;
    document.querySelectorAll(".ln-mode button").forEach(b => b.addEventListener("click", () => {
      const m = b.dataset.m;
      if (m === mode || busy) return;
      const dir = m === "d" ? -1 : 1;   // «Подробно» уезжает влево, «Просто» — вправо
      mode = m;
      save("qc_learn_mode", m);
      document.querySelectorAll(".ln-mode button").forEach(x => x.classList.toggle("on", x.dataset.m === m));
      document.querySelector(".ln-mode-hint").textContent = UI.mode_hint[m];
      const old = vp.querySelector(".ln-body");
      const swap = () => {
        const nb = document.createElement("div");
        nb.className = "ln-body";
        nb.innerHTML = bodyHtml(d, m);
        return nb;
      };
      if (reduce) { old.replaceWith(swap()); attachQuiz(); wireBody(vp); return; }
      busy = true;
      vp.style.height = old.offsetHeight + "px";
      old.style.transform = `translateX(${dir * 60}px)`;
      old.style.opacity = "0";
      setTimeout(() => {
        const nb = swap();
        nb.style.transition = "none";
        nb.style.transform = `translateX(${-dir * 60}px)`;
        nb.style.opacity = "0";
        old.replaceWith(nb);
        attachQuiz();
        wireBody(vp);
        vp.style.height = nb.offsetHeight + "px";
        requestAnimationFrame(() => requestAnimationFrame(() => {
          nb.style.transition = "";
          nb.style.transform = "";
          nb.style.opacity = "";
        }));
        setTimeout(() => { vp.style.height = ""; busy = false; }, 320);
      }, 200);
    }));
  }

  /* ---------- маршрут ---------- */
  // Старые адреса 1 и 2 курса (ссылки в Discord) ведут на ту же тему в едином курсе.
  const OLD_ROUTES = {
    k1: [1, 2, 3, 4, 1, 5, 7, 6, 19, 14, 8, 18, 8, 9, 8, 18, 19, 20, 20, 21, 23, 23, 24, 24, 25, 26],
    k2: [1, 4, 6, 6, 9, 10, 11, 12, 12, 13, 14, 14, 15, 16, 17, 17, 18, 19, 20, 22, 22, 24, 24, 25, 25, 26]
  };
  function route() {
    const h = location.hash.slice(1);
    const old = h.match(/^(k[12])(?:-(\d+))?$/);
    if (old) {
      const n = OLD_ROUTES[old[1]][Number(old[2]) - 1];
      location.replace(n ? `#qa-${n}` : "#qa");
      return;
    }
    const m = h.match(/^(qa)-(\d+)$/);
    if (m && C[m[1]].titles[m[2]]) return renderPair(m[1], Number(m[2]));
    renderCourse("qa");
  }
  window.addEventListener("hashchange", route);
  route();
})();
