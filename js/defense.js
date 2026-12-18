/* Защита проекта (defense.html): переключатель «Простой / Продвинутый» и вывод js/defense/content.js.
   Оформление берётся из классов страниц пар (css/learn.css): ln-sec, ln-level-bar, ln-variants, ln-code. */
(function () {
  "use strict";
  const load = (key, fallback) => {
    try { const raw = localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw); } catch (e) { return fallback; }
  };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ } };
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
  const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  const tr = (ru, kz) => (L === "kz" ? kz : ru);

  const fromHash = location.hash.slice(1);
  let mode = ["simple", "full"].includes(fromHash) ? fromHash : (load("qc_defense_mode", "full") === "simple" ? "simple" : "full");
  let copies = [];

  const paras = list => list.map(p => `<p>${md(p)}</p>`).join("");
  const items = (list, tag = "ul") => `<${tag} class="ln-simple-list">${list.map(x => `<li>${md(x)}</li>`).join("")}</${tag}>`;
  const links = list => `<div class="ln-first-links">${list.map(([label, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`).join("")}</div>`;
  const code = (text, label) => {
    copies.push(text);
    return `<div class="ln-code"><pre>${esc(text)}</pre><button type="button" class="btn btn-ghost ln-copy" data-copy="${copies.length - 1}">${esc(label || tr("Скопировать", "Көшіру"))}</button></div>`;
  };
  const section = (id, title, body) => `<section class="ln-sec" aria-labelledby="df-${id}"><h2 id="df-${id}">${title}</h2>${body}</section>`;

  function variantData(s) {
    const saved = Number(load("qc_defense_variant", 0));
    const idx = Number.isInteger(saved) && saved >= 0 && saved < s.variants.length ? saved : 0;
    const source = s.variants[idx];
    const v = s.names ? { ...source, title: s.names[idx], scenarios: s.scenarios[idx] } : source;
    const vars = {
      num: idx + 1, title: v.title, n: v.steps.length, k: v.scenarios.length,
      list: v.scenarios.map((x, i) => `${i + 1}. ${x}`).join("\n"),
      inline: v.scenarios.map(x => x.replace(/\.$/, "").replace(/^./, c => c.toLowerCase())).join("; ")
    };
    const prompt = fill(s.rules, { test: v.test }) + "\n\nШаги:\n" + v.steps.map(([text, c], i) => `${i + 1}. ${text} Код: ${c}`).join("\n");
    const ready = "import { test, expect } from '@playwright/test';\n\n" +
      `test('${v.test}', async ({ page, request }) => {\n${v.steps.map(([, c]) => "  " + c).join("\n")}\n});`;
    return { idx, v, vars, prompt, ready };
  }

  function renderSimple() {
    const s = { ...C.simple, variants: D.ru.simple.variants }, { idx, v, vars, prompt, ready } = variantData(s);
    const bar = `<div class="ln-variant-bar"><span class="ln-variant-label">${esc(s.variantLabel)}</span><div class="ln-variants" role="group" aria-label="${esc(s.variantLabel)}">${s.variants.map((x, i) =>
      `<button type="button" data-variant="${i}" class="ln-variant-btn${i === idx ? " on" : ""}" aria-pressed="${i === idx}">${i + 1}. ${esc(s.names?.[i] || x.title)}</button>`).join("")}</div></div>`;
    const qa = `<p class="ln-sample-note">${md(s.qaNote)}</p><ol class="ln-simple-list df-qa">${s.qa.map(([q, a]) => `<li><p><strong>${md(q)}</strong></p><p>${md(a)}</p></li>`).join("")}</ol>`;
    return [
      section("prep", esc(s.prepTitle), paras([C.setup]) + items(s.prep, "ol") + links(s.links)),
      section("variant", tr("Твой автотест", "Сенің автотестің"), bar +
        `<h3>${esc(s.scenariosTitle)} (${v.steps.length} ${tr("шагов", "қадам")})</h3>` + items(v.scenarios, "ol") +
        `<h3>${esc(s.promptTitle)}</h3><p>${md(fill(s.promptNote, vars))}</p>` + code(prompt, tr("Скопировать промпт", "Промптты көшіру")) +
        `<details class="df-ready"><summary>${esc(s.codeSummary)}</summary>${code(ready, tr("Скопировать код", "Кодты көшіру"))}</details>` +
        `<h3>${esc(s.runTitle)}</h3>` + items(s.run, "ol") +
        `<h3>${esc(s.readTitle)}</h3>` + items(s.read)),
      section("result", esc(s.resultTitle), `<p class="ln-sample-note">${md(s.resultNote)}</p>` + code(fill(s.result, vars), tr("Скопировать шаблон", "Үлгіні көшіру"))),
      section("qa", esc(s.qaTitle), qa)
    ].join("");
  }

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
    const example = mode === "full" ? `<details class="df-ready">
      <summary>${tr("Пример трёх слайдов о проверке кинотеатра", "Кинотеатрды тексеру туралы үш слайдтың мысалы")}</summary>
      <div class="df-examples">${["map","proof","release"].map((name,i) => {
        const url = `img/lessons/screens/project-${name}-${L}.png`;
        return `<a href="${url}" target="_blank" rel="noopener"><img loading="lazy" src="${url}" alt="${esc(C.timeline[i])}"></a>`;
      }).join("")}</div>
      <p>${tr("«По правилу два места стоят 6 000 ₸. На экране 5 000 ₸. Ручная проверка и автотест показали одну ошибку. Предлагаю отложить выпуск и повторить расчёт после исправления».",
      "«Ереже бойынша екі орын 6 000 ₸ тұрады. Экранда 5 000 ₸. Қолмен тексеру мен автотест бір қатені көрсетті. Нұсқаны шығаруды кейінге қалдырып, түзетуден кейін соманы қайта тексеруді ұсынамын».")}</p>
    </details>` : "";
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

  function renderFull() {
    const f = C.full;
    const templates = f.templates.map(([name, text]) => '<h3>' + esc(name) + '</h3>' + code(text)).join("");
    return `<details class="ln-sec df-ready">
        <summary>${tr("Пример тест-кейса и шаблоны для папки проекта","Тест-кейс мысалы мен жоба бумасына арналған үлгілер")}</summary>
        <p>${esc(f.example)}</p>${templates}
      </details>${links(f.links)}`;
  }

  function render(keepScroll) {
    copies = [];
    const y = window.scrollY;
    const modes = Object.entries(C.modes).map(([key, [title]]) =>
      `<button type="button" data-mode="${key}" class="${mode === key ? "on" : ""}" aria-pressed="${mode === key}">${esc(title)}</button>`
    ).join("");
    app.innerHTML = `<div class="wrap section ln ln-first ln-two-level df">
      <div class="ln-crumbs"><a href="learn.html#qa">${tr("Уроки", "Сабақтар")}</a> › ${tr("Защита", "Қорғау")}</div>
      <h1>${esc(C.title)}</h1>
      <p class="df-lead">${md(C.lead)}</p>
      <div class="ln-level-bar">
        <div class="ln-mode ln-level" role="group" aria-label="${tr("Уровень проекта", "Жоба деңгейі")}">${modes}</div>
        <p class="ln-level-hint">${esc(C.modes[mode][1])}</p>
      </div>
      ${criteria(C[mode])}
      ${talk(C[mode])}
      ${mode === "simple" ? renderSimple() : renderFull()}
    </div>`;
    app.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => {
      if (b.dataset.mode === mode) return;
      mode = b.dataset.mode;
      save("qc_defense_mode", mode);
      history.replaceState(null, "", "#" + mode);
      render(true);
    }));
    app.querySelectorAll("[data-variant]").forEach(b => b.addEventListener("click", () => {
      save("qc_defense_variant", Number(b.dataset.variant));
      render(true);
    }));
    app.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => {
      const text = copies[Number(b.dataset.copy)], label = b.textContent;
      const done = () => { b.textContent = tr("Скопировано ✓", "Көшірілді ✓"); setTimeout(() => { b.textContent = label; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => prompt("Ctrl+C", text));
      else prompt("Ctrl+C", text);
    }));
    if (keepScroll) window.scrollTo(0, y);
  }

  window.addEventListener("hashchange", () => {
    const h = location.hash.slice(1);
    if (["simple", "full"].includes(h) && h !== mode) { mode = h; save("qc_defense_mode", mode); render(); }
  });
  render();
})();
