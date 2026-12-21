/* Ответы для ментора на странице пары (с 18.12.2026). Видны только профилю с ролью admin (Мантор, мини Мантор):
   при входе на api-state.html сервер выдаёт такому профилю ключ ментора (qc_api_profile.mentorKey).
   Самих ответов в этом файле и на сайте НЕТ: они лежат на сервере (cloud-api/src/mentor/, не в git) и приходят
   по GET /mentor/answers/<пара> только с ключом ментора. Студент без ключа получает 403. */
(function () {
  "use strict";
  const q = new URLSearchParams(location.search);
  const local = /^http:\/\/127\.0\.0\.1:\d+$/.test(q.get("api") || "") ? q.get("api") : ""; // проверка на своём ПК
  const HOST = local || "https://qala-api.lilguntrap.workers.dev";
  const OPEN_KEY = "qc_mentor_open";
  const cache = {}; // пара → данные или Promise
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const md = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const profile = () => { try { return JSON.parse(localStorage.getItem("qc_api_profile")) || null; } catch (_) { return null; } };
  const mentor = () => { const p = profile(); return p && p.role === "admin" && /^qm-[a-z0-9]{2,24}-[0-9a-f]{32}$/.test(p.mentorKey || "") ? p : null; };
  const isOpen = () => { try { return localStorage.getItem(OPEN_KEY) !== "0"; } catch (_) { return true; } };

  function load(pair, key) {
    if (!cache[pair]) {
      cache[pair] = fetch(`${HOST}/mentor/answers/${pair}`, { cache: "no-store", headers: { "X-Mentor-Key": key } })
        .then(async r => ({ status: r.status, body: await r.json().catch(() => null) }))
        .catch(() => ({ status: 0, body: null }))
        .then(res => { if (res.status !== 200) delete cache[pair]; return res; });
    }
    return cache[pair];
  }

  function variantHtml(d, n) {
    const v = d.variants && d.variants[n];
    if (!v) return `<p class="ln-mentor-msg">Для варианта ${n} ответов нет.</p>`;
    const questions = pairs => pairs?.length
      ? `<dl class="ln-mentor-qa">${pairs.map(([qq, a]) => `<dt>❓ ${md(qq)}</dt><dd>→ ${md(a)}</dd>`).join("")}</dl>`
      : `<p class="ln-mentor-none">Вопросов нет</p>`;
    const row = (label, val) => `<tr><th scope="row">${esc(label)}</th><td>${md(val)}</td></tr>`;
    const review = v.rows
      ? v.rows.map(([label, value]) => row(label, value)).join("")
      : row("Баг", v.bug) + row("Как воспроизвести", v.steps) + row("Ожидаемо", v.expected) +
        row("Фактически", v.actual) + row("Severity", v.severity) +
        (v.difficulty ? row("Сложность найти", `${v.difficulty} из 10`) : "");
    // В исходном ключе 15–16 пояснения к задачам берутся из карточки дефекта.
    const notes = v.taskNotes ? v.taskNotes.map(md) : v.tc ? [
      `У этого варианта: ID <code>${esc(v.tc)}</code>, ожидаемый результат — ${md(v.expected)}.`,
      `Пример заголовка: <i>${esc(v.title)}</i>. Severity — <b>${esc(v.severity)}</b>.`
    ] : [];
    const test = v.test ? `<details class="ln-mentor-more"><summary>${esc(v.testLabel || "Эталонный автотест")} <code>${esc(v.testFile || `bug${String(n).padStart(2, "0")}.spec.js`)}</code></summary><pre>${esc(v.test)}</pre></details>` : "";
    const c = d.case;
    return `
      <p class="ln-mentor-var"><b>Вариант ${n}</b> · ${esc(v.area)} · <b>${esc(v.rule)}</b></p>
      <h3>Вопросы студента по правилу → что ответить</h3>
      ${questions(v.questions)}
      <h3>${esc(v.reviewTitle || (v.rows ? "Разбор варианта" : "Баг варианта"))}</h3>
      <table class="ln-mentor-table"><tbody>${review}</tbody></table>
      ${v.note ? `<p class="ln-mentor-note">⚠ ${md(v.note)}</p>` : ""}
      <h3>Задачи — что засчитывать</h3>
      <ol class="ln-mentor-list">${d.tasks.map((task, i) =>
        `<li>${md(task)}${notes[i] ? "<br>" + notes[i] : ""}${i === d.tasks.length - 1 ? test : ""}</li>`
      ).join("")}</ol>
      ${d.oral ? `<details class="ln-mentor-more"><summary>${esc(d.oralTitle || "Устная минута — вопросы и ответы")}</summary>${questions(d.oral)}</details>` : ""}
      ${d.problems ? `<details class="ln-mentor-more"><summary>Частые проблемы с автотестом</summary><ul class="ln-mentor-list">${d.problems.map(p => `<li>${md(p)}</li>`).join("")}</ul></details>` : ""}
      ${c ? `<h3>Кейс пары: ${esc(c.title)}</h3>
      <p><b>Дать по просьбе студента:</b></p><ul class="ln-mentor-list">${c.give.map(g => `<li>${md(g)}</li>`).join("")}</ul>
      <p><b>Ловушка:</b> ${md(c.trap)}</p>
      <p><b>Хороший ответ:</b></p><ul class="ln-mentor-list">${c.good.map(g => `<li>${md(g)}</li>`).join("")}</ul>
      ${c.grading ? `<p class="ln-mentor-msg">${md(c.grading)}</p>` : ""}` : ""}
      ${d.learn ? `<details class="ln-mentor-more"><summary>Что сегодня должны выучить студенты</summary><ol class="ln-mentor-list">${d.learn.map(p => `<li>${md(p)}</li>`).join("")}</ol>
        ${d.about ? `<ul class="ln-mentor-list">${d.about.map(p => `<li>${md(p)}</li>`).join("")}</ul>` : ""}</details>` : ""}`;
  }

  // slot — <div data-mentor-slot> вверху страницы пары; route — «qa-15»; variant — номер 1–20 (0 — у пары нет вариантов)
  function mount(root, route, variant) {
    const slot = root.querySelector("[data-mentor-slot]");
    const m = mentor(), pair = Number((String(route).match(/^qa-(\d+)$/) || [])[1]);
    if (!slot || !m || !pair) return;
    const who = esc(m.title || m.name);
    const frame = inner => {
      slot.innerHTML = `<details class="ln-mentor"${isOpen() ? " open" : ""}><summary>🔒 Ответы для ментора <span>· видят только админы · ${who}</span></summary><div class="ln-mentor-body">${inner}</div></details>`;
      slot.querySelector("details").addEventListener("toggle", e => { try { localStorage.setItem(OPEN_KEY, e.target.open ? "1" : "0"); } catch (_) { /* storage unavailable */ } });
    };
    const show = res => {
      if (!slot.isConnected) return;
      if (res.status === 200) frame(variant ? variantHtml(res.body, variant) : `<p class="ln-mentor-msg">Выбери вариант.</p>`);
      else if (res.status === 404) frame(`<p class="ln-mentor-msg">Для пары ${pair} ответов пока нет.</p>`);
      else if (res.status === 403) frame(`<p class="ln-mentor-msg">Ключ ментора не подошёл: на странице <a href="api-state.html">«Ключ и профиль»</a> нажми «Выйти» и войди снова.</p>`);
      else frame(`<p class="ln-mentor-msg">Нет связи с сервером ответов. Проверь интернет и обнови страницу.</p>`);
    };
    const ready = cache[pair];
    if (ready && ready.done) { show(ready.done); return; }
    frame(`<p class="ln-mentor-msg">Загружаю ответы…</p>`);
    load(pair, m.mentorKey).then(res => { if (cache[pair]) cache[pair].done = res; show(res); });
  }

  window.LEARN_MENTOR = { mount };
})();
