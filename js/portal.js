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
  const version = () => QAVersions.current;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const T = {
    ru: {
      portal: "QA Portal",
      home: "Главная портала",
      shop: "Магазин", learn: "Уроки", kb: "База знаний",
      hub_title: "QA Portal",
      hub_sub: "Здесь всё для тестирования сайта кофейни qala coffe: уроки, база знаний и сам сайт в трёх версиях.",
      hub_version: "Сейчас на стенде: <b>версия {v}</b>. Сменить версию — в меню «qala coffe» вверху.",
      tiles: [
        ["home.html", "🛒", "Магазин", "Сайт кофейни, который мы тестируем."],
        ["learn.html", "🎓", "Уроки", "Все пары: короткое объяснение, примеры и понятная задача на сегодня."],
        ["kb.html", "📚", "База знаний", "Понятные темы, инструменты QA и пошаговые инструкции для практики."],
        ["defense.html", "🎤", "Защита", "Итоговая защита курса: режимы, задание, шаблон и вопросы ментора."],
      ],
      reset_title: "Начать с чистого листа",
      reset_text: "Удалить всё, что сайт хранит в этом браузере: аккаунты, корзину, заказы, черновики работ в уроках, язык, тему, версию и другие настройки. Вход в профиль API тоже сбросится: войди снова именем и паролем — данные на сервере останутся. Сайт откроется как в первый раз.",
      reset_btn: "Сбросить мои данные",
      reset_confirm: "Удалить всё, что сайт хранит в этом браузере? Черновики работ в уроках тоже удалятся — скопируй их заранее, если они нужны.",
      reset_done: "Готово: всё сброшено. Страница перезагружается…",
    },
    kz: {
      portal: "QA Portal",
      home: "Порталдың басты беті",
      shop: "Дүкен", learn: "Сабақтар", kb: "Білім қоры",
      hub_title: "QA Portal",
      hub_sub: "qala coffe кофеханасының сайтын тестілеуге қажеттінің бәрі осында: сабақтар, білім қоры және сайттың өзі үш нұсқада.",
      hub_version: "Қазір стендте: <b>{v} нұсқа</b>. Нұсқаны жоғарыдағы «qala coffe» мәзірінде ауыстыруға болады.",
      tiles: [
        ["home.html", "🛒", "Дүкен", "Біз тестілейтін кофехана сайты."],
        ["learn.html", "🎓", "Сабақтар", "Барлық сабақ: қысқа түсіндіру, мысалдар және бүгінгі түсінікті тапсырма."],
        ["kb.html", "📚", "Білім қоры", "Түсінікті тақырыптар, QA құралдары және тәжірибеге арналған қадамдық нұсқаулықтар."],
        ["defense.html", "🎤", "Қорғау", "Курстың қорытынды қорғауы: режимдер, тапсырма, үлгі және ментор сұрақтары."],
      ],
      reset_title: "Таза парақтан бастау",
      reset_text: "Сайттың осы браузерде сақтағанының бәрін өшіру: аккаунттар, себет, тапсырыстар, сабақтардағы жұмыс жобалары, тіл, тақырып, нұсқа және басқа баптаулар. API профиліне кіру де өшеді: атың мен пароліңмен қайта кір — сервердегі деректер сақталады. Сайт алғаш ашқандай болады.",
      reset_btn: "Деректерімді тазарту",
      reset_confirm: "Сайттың осы браузерде сақтағанының бәрін өшіру керек пе? Сабақтардағы жұмыс жобалары да өшеді — керек болса, алдын ала көшіріп ал.",
      reset_done: "Дайын: бәрі тазартылды. Бет қайта жүктелуде…",
    }
  };
  const t = (k, vars) => {
    let s = T[lang()][k];
    if (vars) Object.keys(vars).forEach(x => { s = s.split("{" + x + "}").join(vars[x]); });
    return s;
  };

  const pages = {};

  pages.hub = function (app) {
    const kk = lang() === "kz";
    const tr = (ru, kz) => kk ? kz : ru;
    app.innerHTML = `
      <section class="wrap hub">
        <div class="hub-hero">
          <div class="hub-hero-copy"><span class="hub-eyebrow"><i></i> ${tr("ТВОЯ ТЕРРИТОРИЯ ПРАКТИКИ", "СЕНІҢ ПРАКТИКА АЛАҢЫҢ")}</span>
          <h1>${tr("Любопытство.<br>Практика.<br><em>Твой первый баг.</em>", "Қызығушылық.<br>Практика.<br><em>Алғашқы багың.</em>")}</h1>
          <p>${tr("QA — это внимательность и осознанное мышление. Замечай то, что другие пропустили, и объясняй, почему это важно.", "QA — бұл зейін мен саналы ойлау. Басқалар байқамағанды байқа және оның неге маңызды екенін түсіндір.")}</p>
          <div class="hub-cta"><a class="btn hub-primary" href="home.html">${tr("Открыть qala coffe", "qala coffe ашу")} <span>↗</span></a><a class="hub-secondary" href="learn.html#k1">${tr("Начать с уроков", "Сабақтардан бастау")} <span>→</span></a></div>
          <div class="hub-details"><span><i class="mint-dot"></i> ${tr("Учебный API — в облаке", "Оқу API-і — бұлтта")}</span><span>RU + KZ</span></div>
          </div>
          <div class="hub-side">
          <section class="hub-rules" aria-labelledby="hub-rules-title">
            <div class="hub-rules-head"><strong id="hub-rules-title">${tr("Оценка за пару", "Сабақ бағасы")}</strong><span>0–100</span></div>
            <ul>
              <li><b>50</b><span>${tr("пришёл вовремя · <em>40 — опоздал</em>", "уақытында келдің · <em>40 — кешіктің</em>")}</span></li>
              <li><b>${tr("до 80", "80-ге дейін")}</b><span>${tr("сделал задачи пары и объяснил их сам", "сабақ тапсырмаларын орындап, өзің түсіндірдің")}</span></li>
              <li><b>${tr("до 100", "100-ге дейін")}</b><span>${tr("разобрал кейс — целую ситуацию из практики. Кейс обязателен, одна попытка, пересдачи нет. Не сдал или сдал плохо — оценка станет ниже, чем за одни задачи", "кейсті талдадың — тәжірибеден алынған толық жағдай. Кейс міндетті, бір мүмкіндік, қайта тапсыру жоқ. Тапсырмасаң немесе нашар тапсырсаң — баға тек тапсырмалардағыдан төмен болады")}</span></li>
            </ul>
            <p>${tr("«Объяснение» помогает разобраться, но баллов не даёт. Ментору можно задавать вопросы за информацией, но не за ответом. Не можешь объяснить задачу или скопировал у ИИ — 0 за неё. Всё сдаётся до конца пары.", "«Түсіндіру» түсінуге көмектеседі, бірақ балл бермейді. Ментордан ақпарат сұрауға болады, дайын жауапты емес. Тапсырманы түсіндіре алмасаң немесе ЖИ-ден көшірсең — 0. Бәрі сабақ соңына дейін тапсырылады.")}</p>
          </section>
          <div class="hub-playground" aria-label="${tr("Схема: запрос меняет цену товара", "Сызба: сұраныс тауар бағасын өзгертеді")}">
            <div class="hero-orbit orbit-one"></div><div class="hero-orbit orbit-two"></div><div class="hero-spark spark-one">✳</div><div class="hero-spark spark-two">+</div>
            <div class="hero-float float-request"><div class="mini-title"><span class="mini-dots">● ● ●</span> request.http</div><div class="mini-request"><b>PATCH</b> /products/3</div><code>{ "price": <span>1800</span> }</code><div class="mini-send">Send <span>↗</span></div></div>
            <div class="hero-flow"><i></i><i></i><i></i><span>→</span></div>
            <div class="hero-float float-coffee"><div class="coffee-symbol"><svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M26 40h45v22a21 21 0 0 1-42 0z" fill="#FEF5E9" stroke="#3B3054" stroke-width="3"/><path d="M71 44h5c16 0 16 24-5 24M22 86h55M43 17c-12 10 10 10 0 20M56 12c-12 10 10 10 0 20" stroke="#3B3054" stroke-width="3" stroke-linecap="round"/></svg></div><strong>${tr("Капучино", "Капучино")}</strong><span class="mini-coffee-sub">qala coffe</span><div class="mini-price"><del>1 200 ₸</del><b>1 800 ₸</b></div><div class="mini-updated"><i></i> ${tr("Обновлено через API", "API арқылы жаңарды")}</div></div>
            <div class="hero-float float-passed"><span class="passed-icon">✓</span><div><strong>Test passed</strong><small>coffee.spec.js · 1.2 s</small></div></div>
            <div class="hero-small-note">${tr("Пример: запрос → ответ → изменение сайта", "Мысал: сұраныс → жауап → сайт өзгерісі")}</div>
          </div>
          </div>
        </div>
        <div class="hub-section-heading" data-reveal><div><span class="hub-eyebrow">${tr("ВСЁ ПОД РУКОЙ", "БӘРІ ҚОЛАСТЫНДА")}</span><h2>${tr("Куда отправимся сегодня?", "Бүгін қайда барамыз?")}</h2></div><p>${tr("От первого вопроса до уверенной проверки.", "Алғашқы сұрақтан сенімді тексеруге дейін.")}</p></div>
        <div class="p-tiles">${t("tiles").map(([href, icon, title, text], i) => href
          ? `<a class="p-tile tile-${i}" href="${href}" data-reveal><span class="tile-number">0${i + 1}</span><span class="p-icon">${icon}</span><strong>${title}</strong><span>${text}</span><span class="tile-arrow">↗</span></a>`
          : `<div class="p-tile off"><span class="p-icon">${icon}</span><strong>${title}</strong><span>${text}</span></div>`).join("")}
        </div>
        <div class="p-reset" data-reveal>
          <div><strong>${t("reset_title")}</strong><br><span class="muted">${t("reset_text")}</span></div>
          <button class="btn btn-ghost" id="reset" type="button">${t("reset_btn")}</button>
        </div>
        <p class="muted" id="reset-msg"></p>
        <footer class="hub-footer"><span>QA Portal <i>×</i> Digital college</span><span>${tr("Учиться интереснее, когда можно попробовать.", "Істеп көрсең, үйрену қызығырақ.")}</span></footer>
      </section>`;
    // Полный сброс: всё, что сайт хранит в браузере, — хранилища, кеши, service worker магазина, базы и cookie.
    document.getElementById("reset").addEventListener("click", async () => {
      if (!confirm(t("reset_confirm"))) return;
      const button = document.getElementById("reset");
      button.disabled = true;
      const quiet = async job => { try { await job(); } catch (e) { /* not available in this browser */ } };
      await quiet(() => localStorage.clear());
      await quiet(() => sessionStorage.clear());
      await quiet(() => document.cookie.split(";").forEach(c => {
        const name = c.split("=")[0].trim();
        if (name) ["/", location.pathname.replace(/[^/]*$/, "")].forEach(path => { document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${path}`; });
      }));
      await quiet(async () => { if (window.caches) for (const key of await caches.keys()) await caches.delete(key); });
      await quiet(async () => { if (navigator.serviceWorker) for (const reg of await navigator.serviceWorker.getRegistrations()) await reg.unregister(); });
      await quiet(async () => { if (indexedDB.databases) for (const db of await indexedDB.databases()) if (db.name) indexedDB.deleteDatabase(db.name); });
      await quiet(() => localStorage.clear());
      document.getElementById("reset-msg").textContent = t("reset_done");
      setTimeout(() => location.replace(location.pathname), 900);
    });
  };

  document.documentElement.lang = lang() === "kz" ? "kk" : "ru";
  const page = document.body.dataset.page;
  QAPortalNavigation.render(page);
  if (pages[page]) pages[page](document.getElementById("app"));

  // GitHub Pages caches HTML as well as assets. Version cross-page links so a
  // previously visited page cannot bring back an older navigation shell.
  const shellRevision = QAPortalNavigation.revision;
  const portalPages = new Set(["index.html", "api-state.html", "learn.html", "kb.html", "defense.html", "home.html", "menu.html", "product.html", "cart.html", "checkout.html", "account.html", "login.html", "register.html", "contacts.html", "aktsii.html"]);
  function refreshPortalLinks() {
    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      const url = new URL(href, location.href);
      if (url.origin !== location.origin || !portalPages.has(url.pathname.split("/").pop())) return;
      if (url.searchParams.get("ui") === shellRevision) return;
      url.searchParams.set("ui", shellRevision);
      link.setAttribute("href", url.pathname + url.search + url.hash);
    });
  }
  refreshPortalLinks();
  // Lessons and the knowledge base render their links after this shared shell.
  new MutationObserver(refreshPortalLinks).observe(document.getElementById("app"), { childList: true, subtree: true });
})();
