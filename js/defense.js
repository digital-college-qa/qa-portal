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

  function criteria(s) {
    const rows = s.accept.map(([name, requirement]) =>
      `<div><dt>${esc(name)}</dt><dd>${md(requirement)}</dd></div>`).join("");
    return section("accept", tr("Критерии приёмки проекта", "Жобаны қабылдау талаптары"),
      paras(s.about) + `<dl class="df-rubric">${rows}</dl>`);
  }

  function talk(s) {
    const rows = C.timeline.map((entry,i) => {
      const [time, label] = entry.split(" · ");
      return `<li><span class="df-time">${esc(time)}</span><div><strong>${esc(label)}</strong> ${md(s.talk[i])}</div></li>`;
    }).join("");
    const example = `<details class="df-ready">
      <summary>${tr("Пример трёх слайдов о проверке кинотеатра", "Кинотеатрды тексеру туралы үш слайдтың мысалы")}</summary>
      <div class="df-examples">${["map","proof","release"].map((name,i) => {
        const url = `img/lessons/screens/project-${name}-${L}.png`;
        return `<a href="${url}" target="_blank" rel="noopener"><img loading="lazy" src="${url}" alt="${esc(C.timeline[i])}"></a>`;
      }).join("")}</div>
      <p>${tr("«По правилу два места стоят 6 000 ₸. На экране 5 000 ₸. Ручная проверка и автотест показали одну ошибку. Предлагаю отложить выпуск и повторить расчёт после исправления».",
      "«Ереже бойынша екі орын 6 000 ₸ тұрады. Экранда 5 000 ₸. Қолмен тексеру мен автотест бір қатені көрсетті. Нұсқаны шығаруды кейінге қалдырып, түзетуден кейін соманы қайта тексеруді ұсынамын».")}</p>
    </details>`;
    return section("talk", tr("Что показать за три минуты", "Үш минутта нені көрсету керек"),
      `<p>${md(C.note)}</p><ol class="df-timeline">${rows}</ol>${example}
      <p class="df-check">${esc(C.check)}</p>
      <details class="df-ready">
        <summary>${tr("Как попросить ИИ сократить отчёт для слайдов", "ЖИ-ден есепті слайдтарға арнап қысқартуды қалай сұрауға болады?")}</summary>
        <p>${tr("Можешь использовать ИИ для оформления. Вставь обезличенный отчёт, добавь свои скриншоты и сверь каждое число с результатами прогонов.",
        "Безендіруге ЖИ қолдануға болады. Жеке деректерді алып тастап, есепті енгіз. Өз скриншоттарыңды қосып, әр санды тексеру нәтижесімен салыстыр.")}</p>
        ${code(C.ai, tr("Скопировать промпт","Промптты көшіру"))}
      </details>`);
  }

  function templatesFor(f) {
    const templates = f.templates.map(([name, text]) => '<h3>' + esc(name) + '</h3>' + code(text)).join("");
    return `<details class="ln-sec df-ready">
        <summary>${tr("Пример тест-кейса и шаблоны для папки проекта","Тест-кейс мысалы мен жоба бумасына арналған үлгілер")}</summary>
        <p>${esc(f.example)}</p>${templates}
      </details>${links(f.links)}`;
  }

  function render() {
    app.innerHTML = `<div class="wrap section ln ln-first ln-two-level df">
      <div class="ln-crumbs"><a href="learn.html#qa">${tr("Уроки", "Сабақтар")}</a> › ${tr("Защита", "Қорғау")}</div>
      <h1>${esc(C.title)}</h1>
      <p class="df-lead">${md(C.lead)}</p>
      ${criteria(C)}
      ${talk(C)}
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
})();
