/* «Мои данные в API» (пары 10–13): что лежит на учебном сервере у студента — корзина и цены, как в магазине.
   Адрес: api-state.html?pair=11&v=20. Страница только читает (GET) раз в 3 секунды; в парах 11–12 есть кнопка
   очистки корзины (DELETE /cart). Показываются значения сервера как есть — страница ничего не пересчитывает,
   чтобы не раскрывать баги вариантов. Предел строки (10) виден только в парах 11–12: в паре 13 его спрашивают у ментора. */
(function () {
  "use strict";
  const HOST = "https://qala-api.lilguntrap.workers.dev";
  const NAME_KEY = "qc_api_name", LIMIT = 10, EVERY = 3000;
  const raw = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch (_) { return f; } };
  const kz = raw("qc_lang", "ru") === "kz";
  const tr = (ru, k) => (kz ? k : ru);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const q = new URLSearchParams(location.search);
  const pair = [10, 11, 12, 13].includes(Number(q.get("pair"))) ? Number(q.get("pair")) : 11;
  const v = Math.min(20, Math.max(1, parseInt(q.get("v"), 10) || 1));
  const hasCart = pair >= 11, showLimit = pair === 11 || pair === 12, canClear = showLimit, showPrices = pair === 10 || pair === 12;
  const valid = n => /^[a-z0-9]{2,24}$/.test(n);
  let name = String(raw(NAME_KEY, "") || "");
  let products = null, lastQty = {}, timer = 0, busy = false;
  const base = () => `${HOST}${pair === 10 ? "" : "/p" + pair}/1.5/v${v}-${name}`;
  const money = x => (typeof x === "number" ? x.toLocaleString("ru-RU").replace(/ /g, " ") + " ₸" : `${esc(JSON.stringify(x))}`);
  const nameOf = n => (n && typeof n === "object" ? n[kz ? "kz" : "ru"] || n.ru : n);

  const app = document.getElementById("app");
  app.innerHTML = `
    <section class="as-wrap">
      <h1>${tr("Мои данные в API", "API-дағы деректерім")}</h1>
      <p class="as-lead">${tr(`Пара ${pair} · вариант ${v}. Здесь видно, что лежит на сервере после твоих запросов из Bruno. Страница обновляется сама каждые 3 секунды — держи её открытой рядом с Bruno.`,
        `${pair}-сабақ · ${v}-нұсқа. Мұнда Bruno-дағы сұраныстарыңнан кейін серверде не жатқаны көрінеді. Бет әр 3 секунд сайын өзі жаңарады — оны Bruno-ның жанында ашық ұста.`)}</p>
      <form class="as-name" id="as-form">
        <label for="as-name-input">${tr("Твоё имя латиницей — как в адресе твоих запросов", "Латынша атың — сұраныстарыңның мекенжайындағыдай")}</label>
        <div class="as-name-row"><input id="as-name-input" autocomplete="off" spellcheck="false" placeholder="${tr("например, aruzhan", "мысалы, aruzhan")}" value="${esc(name)}"><button class="btn" type="submit">${tr("Показать", "Көрсету")}</button></div>
        <p class="as-hint" id="as-name-hint"></p>
      </form>
      <p class="as-addr" id="as-addr"></p>
      <div id="as-status" aria-live="polite"></div>
      <div id="as-cart"></div>
      <div id="as-products"></div>
      <p class="as-updated" id="as-updated"></p>
    </section>`;
  const $ = id => document.getElementById(id);

  function status(kind, html) { $("as-status").innerHTML = html ? `<div class="as-note as-${kind}">${html}</div>` : ""; }

  async function get(path) {
    const res = await fetch(base() + path, { cache: "no-store" });
    const text = await res.text();
    let body = null;
    try { body = text ? JSON.parse(text) : null; } catch (_) { body = text; }
    return { status: res.status, body };
  }

  function explain(r) {
    const code = r.body && r.body.error && r.body.error.code;
    if (code === "INVALID_STUDENT") return tr("Сервер не принял адрес: имя пишется только маленькими латинскими буквами и цифрами, без пробелов.", "Сервер мекенжайды қабылдамады: аты тек кіші латын әріптерімен және сандармен, бос орынсыз жазылады.");
    return tr(`Сервер ответил кодом ${r.status}`, `Сервер ${r.status} кодымен жауап берді`) + (code ? ` · <code>${esc(code)}</code>` : "");
  }

  function cartHtml(cart) {
    const items = Array.isArray(cart && cart.items) ? cart.items : [];
    const head = `<h2>${tr("Корзина на сервере", "Сервердегі себет")}</h2>`;
    if (!items.length) return `${head}<p class="as-empty">${tr("Корзина пуста.", "Себет бос.")}</p>${clearHtml(false)}`;
    const now = {};
    const rows = items.map(i => {
      const id = String(i.id ?? ""), qty = i.quantity;
      now[id] = qty;
      const changed = id in lastQty ? lastQty[id] !== qty : Object.keys(lastQty).length > 0;
      const p = products && products.find(x => x.id === i.productId);
      const title = nameOf(i.name);
      let limit = "";
      if (showLimit && typeof qty === "number" && qty >= LIMIT) limit = qty > LIMIT
        ? `<p class="as-limit as-bad">${tr(`${qty} шт. — больше предела строки (${LIMIT}). Новые POST этого напитка с этим размером получат ошибку 400. Очисти корзину кнопкой ниже и начни задачу заново.`, `${qty} дана — жол шегінен (${LIMIT}) көп. Осы көлемдегі осы сусынға жаңа POST 400 қатесін алады. Төмендегі батырмамен себетті тазалап, тапсырманы қайта баста.`)}</p>`
        : `<p class="as-limit as-warn">${tr(`Строка заполнена: ${LIMIT} из ${LIMIT}. Добавить ещё этот напиток с этим размером нельзя — POST получит ошибку 400.`, `Жол толды: ${LIMIT}/${LIMIT}. Осы көлемдегі осы сусынды тағы қосуға болмайды — POST 400 қатесін алады.`)}</p>`;
      return `<li class="as-line${changed ? " as-changed" : ""}${limit ? " as-full" : ""}">
        ${p && p.img ? `<img src="${esc(p.img)}" alt="">` : `<span class="as-noimg">☕</span>`}
        <div class="as-line-main">
          <strong>${title ? esc(title) : tr("— нет названия", "— атауы жоқ")}</strong>
          <span>${tr("размер", "көлемі")} ${esc(i.size)}${i.syrup ? tr(" · с сиропом", " · шәрбатпен") : ""} · ${money(i.unitPrice)} ${tr("за шт.", "бір данасы")}</span>
          <span class="as-id">${tr("id строки", "жол id-і")}: <code>${esc(id)}</code></span>
          ${limit}
        </div>
        <b class="as-qty">× ${esc(qty)}</b>
      </li>`;
    }).join("");
    lastQty = now;
    return `${head}<ul class="as-lines">${rows}</ul>
      <p class="as-total">${tr("Всего штук", "Барлығы")}: <b>${esc(JSON.stringify(cart.quantity))}</b> · ${tr("Сумма", "Сомасы")}: <b>${money(cart.subtotal)}</b></p>${clearHtml(true)}`;
  }

  function clearHtml(any) {
    if (!canClear || !any) return "";
    return `<p class="as-clear"><button class="btn btn-ghost" type="button" id="as-clear">${tr("Очистить корзину", "Себетті тазалау")}</button> <span class="as-hint">${tr("Удалит все строки на сервере (DELETE /cart), чтобы начать задачу заново.", "Сервердегі барлық жолды өшіреді (DELETE /cart), тапсырманы қайта бастау үшін.")}</span></p>`;
  }

  function productsHtml(list) {
    if (!showPrices || !Array.isArray(list)) return "";
    const note = pair === 12
      ? tr("Цены напитков на сервере. Когда администратор меняет цену запросом PATCH, новая цена появится здесь.", "Сервердегі сусын бағалары. Әкімші PATCH сұранысымен бағаны өзгерткенде, жаңа баға осында шығады.")
      : tr("Каталог на сервере — те же данные, что приходят в Bruno на GET /products.", "Сервердегі каталог — Bruno-ға GET /products сұранысында келетін деректер.");
    return `<h2>${tr("Напитки на сервере", "Сервердегі сусындар")}</h2><p class="as-hint">${note}</p>
      <ul class="as-products">${list.map(p => `<li${p.inStock === false ? ' class="as-out"' : ""}>
        ${p.img ? `<img src="${esc(p.img)}" alt="">` : ""}<strong>${esc(nameOf(p.name))}</strong>
        <span>id ${esc(p.id)} · ${money(p.price)}${p.inStock === false ? tr(" · нет в наличии", " · қолда жоқ") : ""}</span></li>`).join("")}</ul>`;
  }

  async function refresh() {
    if (busy || !valid(name)) return;
    busy = true;
    try {
      if (!products || showPrices) {
        const r = await get("/products");
        if (r.status !== 200) { status("bad", explain(r)); $("as-cart").innerHTML = ""; $("as-products").innerHTML = ""; return; }
        products = Array.isArray(r.body && r.body.items) ? r.body.items : [];
      }
      if (hasCart) {
        const r = await get("/cart");
        if (r.status !== 200) { status("bad", explain(r)); return; }
        $("as-cart").innerHTML = cartHtml(r.body);
        const btn = $("as-clear");
        if (btn) btn.onclick = clearCart;
      }
      $("as-products").innerHTML = productsHtml(products);
      status("", "");
      $("as-updated").textContent = tr("Обновлено: ", "Жаңартылды: ") + new Date().toLocaleTimeString("ru-RU");
    } catch (_) {
      status("bad", tr("Нет связи с сервером. Проверь интернет — страница попробует снова через 3 секунды.", "Сервермен байланыс жоқ. Интернетті тексер — бет 3 секундтан кейін қайта көреді."));
    } finally { busy = false; }
  }

  async function clearCart(e) {
    const btn = e.currentTarget;
    if (!btn.dataset.sure) { btn.dataset.sure = "1"; btn.textContent = tr("Точно очистить? Нажми ещё раз", "Шынымен тазалау ма? Тағы бас"); return; }
    btn.disabled = true;
    try { await fetch(base() + "/cart", { method: "DELETE" }); } catch (_) { /* refresh shows the error */ }
    lastQty = {};
    refresh();
  }

  function start() {
    clearInterval(timer);
    const hint = $("as-name-hint");
    if (!name) { hint.textContent = tr("Впиши имя и нажми «Показать».", "Атыңды жазып, «Көрсету» бас."); return; }
    if (!valid(name)) { hint.textContent = tr("Только маленькие латинские буквы и цифры, без пробелов, от 2 до 24 знаков — как в адресе запросов.", "Тек кіші латын әріптері мен сандар, бос орынсыз, 2-ден 24 таңбаға дейін — сұраныстар мекенжайындағыдай."); return; }
    hint.textContent = "";
    $("as-addr").innerHTML = `${tr("Адрес твоих запросов", "Сұраныстарыңның мекенжайы")}: <code>${esc(base())}</code>`;
    products = null; lastQty = {};
    refresh();
    timer = setInterval(() => { if (!document.hidden) refresh(); }, EVERY);
  }

  $("as-form").addEventListener("submit", e => {
    e.preventDefault();
    name = $("as-name-input").value.trim();
    try { localStorage.setItem(NAME_KEY, JSON.stringify(name)); } catch (_) { /* storage unavailable */ }
    start();
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  start();
})();
