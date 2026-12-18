/* «Мои данные в API» (пары 10–13): профиль студента, ключ X-Api-Key и конструктор запросов (api-builder.js).
   Адрес: api-state.html?pair=11&v=20. Хранилище одно на все пары: пара меняет только адрес запросов (баги урока) и подсказки.
   Вход: имя + пароль (регистрация по коду группы) → личный ключ, его студент копирует в Bruno. Изменения (корзина, цены,
   надписи, фото) студент смотрит в своём магазине qala coffe — блока корзины здесь нет (решение ментора 14.12.2026).
   В парах 10 и 12 ниже — каталог с ценами (GET /products): читается при открытии, дальше WebSocket (/live?key=…) без опроса.
   Значения сервера показываются как есть — страница ничего не пересчитывает, чтобы не раскрывать баги вариантов. */
(function () {
  "use strict";
  const q = new URLSearchParams(location.search);
  const local = /^http:\/\/127\.0\.0\.1:\d+$/.test(q.get("api") || "") ? q.get("api") : ""; // проверка на своём ПК
  const HOST = local || "https://qala-api.lilguntrap.workers.dev";
  const PROFILE_KEY = "qc_api_profile", OLD_NAME_KEY = "qc_api_name", LAST_KEY = "qc_api_last", PING = 45000;
  const raw = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch (_) { return f; } };
  const save = (k, x) => { try { x == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(x)); } catch (_) { /* storage unavailable */ } };
  const kz = raw("qc_lang", "ru") === "kz";
  const tr = (ru, k) => (kz ? k : ru);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isPair = n => [10, 11, 12, 13].includes(Number(n));
  // пара из ссылки урока; без неё — та, что выбрана в магазине (qc_api_pair, магазин один на весь портал)
  const pair = isPair(q.get("pair")) ? Number(q.get("pair")) : isPair(raw("qc_api_pair", 0)) ? Number(raw("qc_api_pair", 0)) : 11;
  const shopUrl = () => `home.html?version=1.5&api=${pair}${local ? "&apihost=" + encodeURIComponent(local) : ""}`;
  const urlV = Math.min(20, Math.max(1, parseInt(q.get("v"), 10) || 1));
  const showPrices = pair === 10 || pair === 12; // каталог с ценами — пары 10 и 12; корзину студент смотрит в магазине
  const okProfile = p => p && /^[a-z0-9]{2,24}$/.test(p.name) && p.variant >= 1 && p.variant <= 20 && /^qk-/.test(p.key);
  let profile = okProfile(raw(PROFILE_KEY, null)) ? raw(PROFILE_KEY, null) : null;
  let products = null, busy = false, again = false, ws = null, pingTimer = 0, retries = 0;
  const base = () => `${HOST}${pair === 10 ? "" : "/p" + pair}/1.5/v${profile.variant}-${profile.name}`;
  const money = x => (typeof x === "number" ? x.toLocaleString("ru-RU").replace(/ /g, " ") + " ₸" : `${esc(JSON.stringify(x))}`);
  const nameOf = n => (n && typeof n === "object" ? n[kz ? "kz" : "ru"] || n.ru : n);
  const app = document.getElementById("app");
  const $ = id => document.getElementById(id);

  const ERR = {
    WRONG_LOGIN: ["Неверное имя или пароль.", "Аты не құпиясөз қате."],
    TOO_MANY_ATTEMPTS: ["Слишком много неверных попыток. Подожди 5 минут или напиши ментору.", "Қате әрекет тым көп. 5 минут күт немесе менторға жаз."],
    NAME_TAKEN: ["Это имя уже занято. Добавь цифру или первую букву фамилии, например aruzhan2 или aruzhank.", "Бұл ат бос емес. Сан немесе тегіңнің бірінші әрпін қос, мысалы aruzhan2 не aruzhank."],
    WRONG_GROUP_CODE: ["Неверный код группы — спроси его у ментора.", "Топ коды қате — оны ментордан сұра."],
    INVALID_NAME: ["Имя: только маленькие латинские буквы и цифры, без пробелов, от 2 до 24 знаков.", "Аты: тек кіші латын әріптері мен сандар, бос орынсыз, 2-ден 24 таңбаға дейін."],
    WEAK_PASSWORD: ["Пароль: от 6 до 64 символов.", "Құпиясөз: 6-дан 64 таңбаға дейін."],
    INVALID_VARIANT: ["Вариант — число от 1 до 20.", "Нұсқа — 1-ден 20-ға дейінгі сан."],
    API_KEY_INVALID: ["Ключ не подошёл. Нажми «Выйти» и войди снова.", "Кілт жарамады. «Шығу» басып, қайта кір."],
    NOT_YOUR_DATA: ["Ключ открывает только твои данные. Нажми «Выйти» и войди снова.", "Кілт тек өз деректеріңді ашады. «Шығу» басып, қайта кір."],
  };
  const errText = (code, status) => (ERR[code] ? tr(ERR[code][0], ERR[code][1]) : tr(`Сервер ответил кодом ${status}`, `Сервер ${status} кодымен жауап берді`) + (code ? ` · <code>${esc(code)}</code>` : ""));

  async function call(method, path, body, headers = {}) {
    const res = await fetch(path.startsWith("http") ? path : HOST + path, {
      method, cache: "no-store",
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
    return { status: res.status, body: data };
  }
  const get = path => call("GET", base() + path, null, { "X-Api-Key": profile.key });

  /* ---------- вход и регистрация ---------- */
  function renderAuth(tab) {
    disconnect();
    const oldName = String(raw(OLD_NAME_KEY, "") || "");
    app.innerHTML = `
    <section class="as-wrap">
      <h1>${tr("Мои данные в API", "API-дағы деректерім")}</h1>
      <p class="as-lead">${tr("Здесь видно, что лежит на сервере после твоих запросов из Bruno. Чтобы твои данные менял только ты, у каждого студента свой профиль: зарегистрируйся один раз, потом входи по имени и паролю.",
        "Мұнда Bruno-дағы сұраныстарыңнан кейін серверде не жатқаны көрінеді. Деректеріңді тек сен өзгертуің үшін әр студенттің өз профилі бар: бір рет тіркел, кейін атың мен құпиясөзіңмен кір.")}</p>
      <div class="as-tabs" role="tablist">
        <button type="button" role="tab" class="as-tab${tab === "login" ? " on" : ""}" data-tab="login" aria-selected="${tab === "login"}">${tr("Вход", "Кіру")}</button>
        <button type="button" role="tab" class="as-tab${tab === "register" ? " on" : ""}" data-tab="register" aria-selected="${tab === "register"}">${tr("Регистрация", "Тіркелу")}</button>
      </div>
      ${tab === "login" ? `
      <form class="as-name as-auth" id="as-auth" novalidate>
        <label>${tr("Имя латиницей", "Латынша атың")}<input id="as-n" autocomplete="username" spellcheck="false" placeholder="${tr("например, aruzhan", "мысалы, aruzhan")}" value="${esc(oldName)}"></label>
        <label>${tr("Пароль", "Құпиясөз")}<input id="as-p" type="password" autocomplete="current-password"></label>
        <button class="btn" type="submit">${tr("Войти", "Кіру")}</button>
        <p class="as-hint">${tr("Нет профиля — открой вкладку «Регистрация». Забыл пароль — напиши ментору в свою ветку.", "Профилің жоқ болса — «Тіркелу» қойындысын аш. Құпиясөзді ұмытсаң — өз тармағыңда менторға жаз.")}</p>
      </form>` : `
      <form class="as-name as-auth" id="as-auth" novalidate>
        <label>${tr("Имя латиницей — оно будет в адресе твоих запросов", "Латынша атың — ол сұраныстарыңның мекенжайында болады")}<input id="as-n" autocomplete="username" spellcheck="false" placeholder="${tr("например, aruzhan", "мысалы, aruzhan")}" value="${esc(oldName)}"></label>
        <label>${tr("Номер варианта (по списку группы)", "Нұсқа нөмірі (топ тізімі бойынша)")}<input id="as-v" type="number" min="1" max="20" value="${urlV}"></label>
        <label>${tr("Пароль — от 6 символов. Не ставь пароль от почты или соцсетей", "Құпиясөз — 6 таңбадан. Пошта не әлеуметтік желі құпиясөзін қойма")}<input id="as-p" type="password" autocomplete="new-password"></label>
        <label>${tr("Код группы — даёт ментор", "Топ коды — ментор береді")}<input id="as-g" autocomplete="one-time-code" spellcheck="false" readonly data-lpignore="true" data-1p-ignore data-bwignore data-form-type="other"></label>
        <button class="btn" type="submit">${tr("Зарегистрироваться", "Тіркелу")}</button>
      </form>`}
      <div id="as-status" aria-live="polite"></div>
    </section>`;
    app.querySelectorAll("[data-tab]").forEach(b => (b.onclick = () => renderAuth(b.dataset.tab)));
    // Код группы (у ментора — ключ ментора) браузер не должен запоминать и подставлять сам:
    // поле только для чтения, пока его не коснулись (автозаполнение такие поля пропускает), и всегда пустое при показе
    const g = $("as-g");
    if (g) {
      g.value = "";
      const unlock = () => g.removeAttribute("readonly");
      ["pointerdown", "focus", "keydown"].forEach(ev => g.addEventListener(ev, unlock, { once: true }));
    }
    $("as-auth").onsubmit = async e => {
      e.preventDefault();
      const btn = e.target.querySelector("button[type=submit]");
      const body = { name: $("as-n").value.trim().toLowerCase(), password: $("as-p").value };
      if (tab === "register") Object.assign(body, { variant: Number($("as-v").value), group: $("as-g").value.trim() });
      btn.disabled = true;
      status("", "");
      try {
        const r = await call("POST", `/account/${tab}`, body);
        if (r.status === 200 || r.status === 201) {
          e.target.reset();   // пароль и код группы не остаются в форме (кнопка «Назад» вернула бы их из кэша страницы)
          ["as-p", "as-g"].forEach(id => { const el = $(id); if (el) el.value = ""; });
          profile = { name: r.body.name, variant: r.body.variant, key: r.body.key };
          // ментор и помощник: роль admin и ключ ментора — открывает «Ответы для ментора» на страницах пар
          if (r.body.role === "admin") Object.assign(profile, { role: "admin", title: r.body.title, mentorKey: r.body.mentorKey });
          save(PROFILE_KEY, profile);
          save(OLD_NAME_KEY, profile.name);
          save(LAST_KEY, profile.name);
          save("qc_api_pair", pair);
          if (q.get("back") === "shop") { location.href = shopUrl(); return; }
          renderProfile(r.status === 201);
        } else status("bad", errText(r.body && r.body.error && r.body.error.code, r.status));
      } catch (_) {
        status("bad", tr("Нет связи с сервером. Проверь интернет и попробуй ещё раз.", "Сервермен байланыс жоқ. Интернетті тексеріп, қайта көр."));
      } finally { btn.disabled = false; }
    };
  }

  /* ---------- профиль и данные ---------- */
  function renderProfile(fresh) {
    const other = q.has("v") && urlV !== profile.variant; // только если ссылка пары явно назвала другой вариант
    app.innerHTML = `
    <section class="as-wrap">
      <h1>${tr("Мои данные в API", "API-дағы деректерім")}</h1>
      <div class="as-name as-me">
        <p class="as-me-row"><span>${tr("Профиль", "Профиль")}: <b>${esc(profile.title || profile.name)}</b>${profile.role === "admin" ? ` (${esc(profile.name)}) · <b>${tr("админ", "админ")}</b>` : ` · ${tr("вариант", "нұсқа")} <b>${profile.variant}</b>`}</span>
          <button class="btn btn-ghost" type="button" id="as-logout">${tr("Выйти", "Шығу")}</button></p>
        ${profile.role === "admin" ? `<p class="as-note as-good">Ответы для ментора — вверху страницы каждой пары: открой пару и выбери вариант. Студенты их не видят.</p>` : ""}
        ${fresh ? `<p class="as-note as-good">${tr("Профиль создан. Запомни имя и пароль — по ним ты будешь входить.", "Профиль жасалды. Атың мен құпиясөзіңді есте сақта — солар арқылы кіресің.")}</p>` : ""}
        <p class="as-key-label">${tr("Твой ключ — пропуск к твоим данным на сервере. В Bruno его вставляют в заголовок", "Сенің кілтің — сервердегі деректеріңе рұқсат. Bruno-да оны тақырыпқа қояды:")} <code>X-Api-Key</code>${tr(". Никому не отправляй.", ". Ешкімге жіберме.")}</p>
        <div class="as-key"><code id="as-key">${esc(profile.key)}</code><button class="btn" type="button" id="as-copy">${tr("Копировать", "Көшіру")}</button></div>
      </div>
      <div class="as-shop"><a class="btn" href="${shopUrl()}">${tr("Открыть мой магазин qala coffe", "Менің qala coffe дүкенімді ашу")}</a>
        <p class="as-hint">${tr("Магазин с твоими данными с сервера: всё, что ты меняешь через API, — цены, названия, фото, слова на страницах, корзина — сразу видно там. Пока ты вошёл в профиль, этот же магазин открывается и по кнопке «qala coffe» вверху (версия 1.5). Корзина и данные одни на все пары 10–13: на любой паре это тот же магазин.", "Сервердегі деректеріңмен дүкен: API арқылы өзгерткеннің бәрі — бағалар, атаулар, суреттер, беттердегі сөздер, себет — онда бірден көрінеді. Профиліңе кіріп тұрғанда, осы дүкен жоғарыдағы «qala coffe» батырмасынан да ашылады (1.5 нұсқасы). Себет пен деректер 10–13-сабақтың бәріне ортақ: кез келген сабақта дүкен сол біреу.")}</p></div>
      ${other ? `<p class="as-note as-warn">${tr(`Ссылка открыта для варианта ${urlV}, а в твоём профиле вариант ${profile.variant}. Показаны данные твоего профиля. Если вариант в профиле неверный — напиши ментору.`, `Сілтеме ${urlV}-нұсқаға ашылды, ал профиліңде ${profile.variant}-нұсқа. Профиліңнің деректері көрсетілген. Профильдегі нұсқа қате болса — менторға жаз.`)}</p>` : ""}
      <p class="as-addr">${tr(`Адрес запросов на паре ${pair}`, `${pair}-сабақтағы сұраныстар мекенжайы`)}: <code>${esc(base())}</code></p>
      <p class="as-hint"><a href="#as-builder">${tr("Конструктор запросов ↓", "Сұраныс құрастырғышы ↓")}</a> — ${tr("собери запрос из готовых слов: от корзины до надписей и фото в магазине.", "сұранысты дайын сөздерден құрастыр: себеттен дүкендегі жазулар мен суреттерге дейін.")}</p>
      ${showPrices ? `<h2 class="as-pair">${tr("Напитки на сервере", "Сервердегі сусындар")}</h2><p class="as-live" id="as-live"></p>` : ""}
      <div id="as-status" aria-live="polite"></div>
      <div id="as-products"></div>
      <p class="as-updated" id="as-updated"></p>
      <section class="ab" id="as-builder"></section>
    </section>`;
    $("as-logout").onclick = () => {
      // у ментора и помощника после выхода не оставлять на компьютере даже имя
      if (profile && profile.role === "admin") { save(OLD_NAME_KEY, null); save(LAST_KEY, null); }
      save(PROFILE_KEY, null); profile = null; renderAuth("login");
    };
    $("as-copy").onclick = async e => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(profile.key); } catch (_) {
        const r = document.createRange(); r.selectNodeContents($("as-key")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand("copy");
      }
      b.textContent = tr("Скопировано ✓", "Көшірілді ✓");
      setTimeout(() => { b.textContent = tr("Копировать", "Көшіру"); }, 1800);
    };
    if (window.QAApiBuilder) window.QAApiBuilder.mount($("as-builder"), { host: HOST, student: `v${profile.variant}-${profile.name}`, key: profile.key, kz });
    products = null;
    if (showPrices) { refresh(); connect(); }
  }

  function status(kind, html) { const el = $("as-status"); if (el) el.innerHTML = html ? `<div class="as-note as-${kind}">${html}</div>` : ""; }
  function liveState(kind) {
    const el = $("as-live");
    if (!el) return;
    el.className = "as-live as-live-" + kind;
    el.textContent = kind === "on"
      ? tr("● Обновляется сама: отправил запрос в Bruno — изменения появятся здесь сразу.", "● Өзі жаңарады: Bruno-да сұраныс жібердің бе — өзгерістер осында бірден шығады.")
      : kind === "wait" ? tr("○ Подключаюсь к серверу…", "○ Серверге қосылып жатырмын…")
      : tr("○ Связь с сервером прервалась — нажми F5, чтобы увидеть свежие данные.", "○ Сервермен байланыс үзілді — жаңа деректерді көру үшін F5 бас.");
  }

  function explain(r) {
    const code = r.body && r.body.error && r.body.error.code;
    if (code === "INVALID_STUDENT") return tr("Сервер не принял адрес: имя пишется только маленькими латинскими буквами и цифрами, без пробелов.", "Сервер мекенжайды қабылдамады: аты тек кіші латын әріптерімен және сандармен, бос орынсыз жазылады.");
    return errText(code, r.status);
  }

  function productsHtml(list) {
    if (!showPrices || !Array.isArray(list)) return "";
    const note = pair === 12
      ? tr("Цены напитков на сервере. Когда администратор меняет цену запросом PATCH, новая цена появится здесь.", "Сервердегі сусын бағалары. Әкімші PATCH сұранысымен бағаны өзгерткенде, жаңа баға осында шығады.")
      : tr("Каталог на сервере — те же данные, что приходят в Bruno на GET /products.", "Сервердегі каталог — Bruno-ға GET /products сұранысында келетін деректер.");
    return `<p class="as-hint">${note}</p>
      <ul class="as-products">${list.map(p => `<li${p.inStock === false ? ' class="as-out"' : ""}>
        ${p.img ? `<img src="${esc(p.img)}" alt="">` : ""}<strong>${esc(nameOf(p.name))}</strong>
        <span>id ${esc(p.id)} · ${money(p.price)}${p.inStock === false ? tr(" · нет в наличии", " · қолда жоқ") : ""}</span></li>`).join("")}</ul>`;
  }

  async function refresh() {
    if (!profile) return;
    if (busy) { again = true; return; }
    busy = true;
    try {
      if (!products || showPrices) {
        const r = await get("/products");
        if (r.status !== 200) { status("bad", explain(r)); $("as-products").innerHTML = ""; return; }
        products = Array.isArray(r.body && r.body.items) ? r.body.items : [];
      }
      $("as-products").innerHTML = productsHtml(products);
      status("", "");
      $("as-updated").textContent = tr("Обновлено: ", "Жаңартылды: ") + new Date().toLocaleTimeString("ru-RU");
    } catch (_) {
      status("bad", tr("Нет связи с сервером. Проверь интернет и нажми F5.", "Сервермен байланыс жоқ. Интернетті тексеріп, F5 бас."));
    } finally {
      busy = false;
      if (again) { again = false; refresh(); }
    }
  }

  /* ---------- живое обновление (WebSocket) ---------- */
  function connect() {
    if (!profile || !("WebSocket" in window)) { liveState("off"); return; }
    disconnect();
    liveState("wait");
    const sock = new WebSocket(base().replace(/^http/, "ws") + "/live?key=" + encodeURIComponent(profile.key));
    ws = sock;
    sock.onopen = () => {
      retries = 0;
      liveState("on");
      pingTimer = setInterval(() => { if (sock.readyState === 1) sock.send("ping"); }, PING);
    };
    sock.onmessage = e => {
      if (e.data === "pong") return;
      let m = null;
      try { m = JSON.parse(e.data); } catch (_) { return; }
      if (m && m.type === "changed") refresh();
    };
    sock.onclose = () => {
      clearInterval(pingTimer);
      if (ws !== sock) return; // закрыли сами
      ws = null;
      liveState("off");
      if (retries < 4 && !document.hidden) setTimeout(() => { if (!ws && profile) { connect(); refresh(); } }, 2000 * 2 ** retries++);
    };
  }
  function disconnect() {
    clearInterval(pingTimer);
    if (ws) { const s = ws; ws = null; try { s.close(1000, "bye"); } catch (_) { /* closed */ } }
  }
  // вернулся на вкладку, а соединение пропало — переподключиться и перечитать один раз
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && profile && !ws) { retries = 0; connect(); refresh(); }
  });

  if (profile) renderProfile(false); else renderAuth(raw(LAST_KEY, "") ? "login" : "register");
  // страница вернулась из кэша браузера («Назад», восстановленная вкладка) — показать заново, с пустыми полями:
  // профиль мог смениться (выход в другой вкладке), а в старой форме могли остаться пароль и код группы
  window.addEventListener("pageshow", e => {
    if (!e.persisted) return;
    profile = okProfile(raw(PROFILE_KEY, null)) ? raw(PROFILE_KEY, null) : null;
    if (profile) renderProfile(false); else renderAuth(raw(LAST_KEY, "") ? "login" : "register");
  });
})();
