/* Конструктор запросов на странице «Мои данные в API» (api-state.html). Студент собирает запрос из «слов»: метод,
   части адреса и поля тела. Готовый запрос он переносит в Bruno и видит результат здесь же и в своём магазине.
   Запросы идут на адрес без номера пары (/1.5/v<вариант>-<имя>/…) — там нет учебных багов пар 10–13, а хранилище то же.
   Уровни: 1 — корзина (/cart…), 2 — товары магазина (/site/products…), 3 — надписи, картинки и большие изменения (/site…).
   Проверка не подсказывает ответ: говорит только, в какой части (метод, адрес, тело) ошибка. Пройденные задания —
   localStorage qc_api_builder_done. Подключение: window.QAApiBuilder.mount(элемент, { host, student, key, kz }). */
(function (root) {
  "use strict";
  const DONE_KEY = "qc_api_builder_done";
  const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const load = () => { try { return JSON.parse(localStorage.getItem(DONE_KEY)) || []; } catch (_) { return []; } };
  const store = list => { try { localStorage.setItem(DONE_KEY, JSON.stringify(list)); } catch (_) { /* storage unavailable */ } };

  // Поле тела: строка или [ru, kz] — когда значение зависит от языка магазина.
  const LEVELS = [
    { id: 1, title: ["Корзина", "Себет"], lead: ["Прочитать, добавить, изменить и удалить строки корзины.", "Себет жолдарын оқу, қосу, өзгерту және өшіру."] },
    { id: 2, title: ["Товары магазина", "Дүкен тауарлары"], lead: ["Цена, название, описание и наличие напитка в твоём магазине.", "Дүкеніңдегі сусынның бағасы, атауы, сипаттамасы және бар-жоғы."] },
    { id: 3, title: ["Надписи и фото", "Жазулар мен суреттер"], lead: ["Слова на всех страницах, картинки и большие изменения сразу в нескольких полях.", "Барлық беттердегі сөздер, суреттер және бірнеше өрістегі үлкен өзгерістер."] },
  ];
  const CART = ["Смотри корзину в своём магазине: кнопка «Открыть мой магазин qala coffe» выше.", "Дүкеніңдегі себетке қара: жоғарыдағы «Менің qala coffe дүкенімді ашу» батырмасы."];
  const SHOP = ["Смотри в магазине: кнопка «Открыть мой магазин qala coffe» выше.", "Дүкенге қара: жоғарыдағы «Менің qala coffe дүкенімді ашу» батырмасы."];
  const TASKS = [
    // ---------- уровень 1: корзина ----------
    { id: "cart-read", level: 1, title: ["Посмотреть корзину", "Себетті қарау"],
      goal: ["Получи с сервера всё, что лежит в корзине.", "Себетте жатқанның бәрін серверден ал."],
      method: "GET", path: ["/cart"], extraPath: ["/items", "/site", "/orders"],
      learn: ["GET только читает: на сервере ничего не меняется, тело не нужно.", "GET тек оқиды: серверде ештеңе өзгермейді, дене керек емес."], see: CART },
    { id: "cart-add", level: 1, title: ["Добавить 2 латте размера L", "L көлемді 2 латте қосу"],
      goal: ["Положи в корзину латте (id 4): 2 штуки, размер L.", "Себетке латте (id 4) сал: 2 дана, L көлемі."],
      method: "POST", path: ["/cart", "/items"], extraPath: ["/4", "/products"],
      body: ['"productId": 4', '"quantity": 2', '"size": "L"'], extraBody: ['"productId": "Латте"', '"quantity": 0', '"size": "XL"'],
      learn: ["POST добавляет новое. В теле — что добавить: id напитка, количество и размер.", "POST жаңасын қосады. Денеде — не қосу керек: сусын id-і, саны және көлемі."], see: CART },
    { id: "cart-syrup", level: 1, title: ["Капучино с сиропом", "Шәрбатты капучино"],
      goal: ["Добавь 1 капучино (id 3) размера M с сиропом.", "M көлемді шәрбатты 1 капучино (id 3) қос."],
      method: "POST", path: ["/cart", "/items"], extraPath: ["/3", "/syrup"],
      body: ['"productId": 3', '"quantity": 1', '"size": "M"', '"syrup": true'], extraBody: ['"syrup": "да"', '"quantity": "1"'],
      learn: ["Сироп — true или false без кавычек. \"да\" в кавычках — это текст, сервер его не примет.", "Шәрбат — тырнақшасыз true не false. Тырнақшадағы \"да\" — мәтін, сервер оны қабылдамайды."], see: CART },
    { id: "cart-qty", level: 1, title: ["Изменить количество", "Санын өзгерту"],
      goal: ["Строку «латте, L, без сиропа» сделай на 5 штук.", "«Латте, L, шәрбатсыз» жолын 5 дана қыл."],
      method: "PATCH", path: ["/cart", "/items", "/4-L-0"], extraPath: ["/4", "/products"],
      body: ['"quantity": 5'], extraBody: ['"quantity": 15', '"size": "M"', '"productId": 4'],
      hint: ["id строки приходит в ответе на GET /cart (поле id): напиток-размер-сироп, 0 — без сиропа.", "Жол id-і GET /cart жауабында келеді (id өрісі): сусын-көлем-шәрбат, 0 — шәрбатсыз."],
      learn: ["PATCH меняет часть того, что уже есть. Адрес указывает на одну строку, в теле — только новое количество.", "PATCH бар нәрсенің бір бөлігін өзгертеді. Мекенжай бір жолды көрсетеді, денеде — тек жаңа сан."], see: CART },
    { id: "cart-line-del", level: 1, title: ["Удалить одну строку", "Бір жолды өшіру"],
      goal: ["Убери из корзины строку «латте, L, без сиропа». Остальное не трогай.", "Себеттен «латте, L, шәрбатсыз» жолын алып таста. Қалғанына тиме."],
      method: "DELETE", path: ["/cart", "/items", "/4-L-0"], extraPath: ["/4", "/latte"],
      learn: ["DELETE с id строки в адресе удаляет только её. Тело не нужно.", "Мекенжайында жол id-і бар DELETE тек соны өшіреді. Дене керек емес."], see: CART },
    { id: "cart-clear", level: 1, title: ["Очистить корзину", "Себетті тазалау"],
      goal: ["Удали из корзины всё одним запросом.", "Себеттегінің бәрін бір сұраныспен өшір."],
      method: "DELETE", path: ["/cart"], extraPath: ["/items", "/all"],
      learn: ["Тот же DELETE, но на всю корзину: адрес короче — удаляется больше.", "Сол DELETE, бірақ бүкіл себетке: мекенжай қысқа — көбірек өшеді."], see: CART },
    { id: "orders-read", level: 1, title: ["Посмотреть заказы", "Тапсырыстарды қарау"],
      goal: ["Получи список своих заказов.", "Тапсырыстарыңның тізімін ал."],
      method: "GET", path: ["/orders"], extraPath: ["/cart", "/order"],
      learn: ["Адрес — это «что»: /cart — корзина, /orders — заказы. Метод — «что сделать».", "Мекенжай — «не»: /cart — себет, /orders — тапсырыстар. Әдіс — «не істеу»."], see: SHOP },

    // ---------- уровень 2: товары магазина ----------
    { id: "site-read", level: 2, title: ["Что магазин берёт с сервера", "Дүкен серверден не алады"],
      goal: ["Получи всё, что твой магазин показывает из API: товары, надписи, картинки, корзину.", "Дүкенің API-ден көрсететіннің бәрін ал: тауарлар, жазулар, суреттер, себет."],
      method: "GET", path: ["/site"], extraPath: ["/shop", "/products"],
      learn: ["/site — твоя «песочница»: всё, что видно глазами в магазине. Без X-Api-Key сервер ответит 401.", "/site — сенің «құмсалғышың»: дүкенде көзге көрінетіннің бәрі. X-Api-Key болмаса, сервер 401 қайтарады."], see: SHOP },
    { id: "price", level: 2, title: ["Новая цена латте", "Латтенің жаңа бағасы"],
      goal: ["Поставь латте (id 4) цену 990.", "Латтеге (id 4) 990 бағасын қой."],
      method: "PATCH", path: ["/site", "/products", "/4"], extraPath: ["/price", "/cart"],
      body: ['"price": 990'], extraBody: ['"price": "990 ₸"', '"cost": 990'],
      learn: ["Цена — число без кавычек и без ₸. Имя поля должно совпасть точно: price, а не cost.", "Баға — тырнақшасыз және ₸-сіз сан. Өріс аты дәл сәйкес болуы керек: cost емес, price."], see: SHOP },
    { id: "rename", level: 2, title: ["Переименовать эспрессо", "Эспрессоның атын өзгерту"],
      goal: ["Назови эспрессо (id 1) «Эспрессо дабл».", "Эспрессоны (id 1) «Эспрессо дабл» деп ата."],
      method: "PATCH", path: ["/site", "/products", "/1"], extraPath: ["/name", "/espresso"],
      body: ['"name": "Эспрессо дабл"'], extraBody: ['"title": "Эспрессо дабл"', '"name": Эспрессо дабл'],
      learn: ["Текст в JSON — всегда в кавычках. Без кавычек это уже не JSON, сервер ответит 400.", "JSON-дағы мәтін әрқашан тырнақшада. Тырнақшасыз бұл JSON емес, сервер 400 қайтарады."], see: SHOP },
    { id: "desc", level: 2, title: ["Описание какао", "Какао сипаттамасы"],
      goal: ["Дай какао (id 8) новое описание.", "Какаоға (id 8) жаңа сипаттама бер."],
      method: "PATCH", path: ["/site", "/products", "/8"], extraPath: ["/desc", "/4"],
      body: [['"desc": "Горячий шоколад с маршмеллоу"', '"desc": "Зефирі бар ыстық шоколад"']], extraBody: [['"description": "Горячий шоколад"', '"description": "Ыстық шоколад"'], '"desc": ""'],
      learn: ["Поле описания называется desc. Название поля берут из документации API (GET /site → endpoints).", "Сипаттама өрісі desc деп аталады. Өріс атауын API құжатынан алады (GET /site → endpoints)."], see: SHOP },
    { id: "stock", level: 2, title: ["Мокко закончился", "Мокко таусылды"],
      goal: ["Отметь мокко (id 7) «нет в наличии».", "Моккоға (id 7) «қолда жоқ» деп белгі қой."],
      method: "PATCH", path: ["/site", "/products", "/7"], extraPath: ["/stock", "/8"],
      body: ['"inStock": false'], extraBody: ['"inStock": "нет"', '"inStock": 0'],
      learn: ["Да/нет в JSON — true/false без кавычек. 0 и \"нет\" — не то же самое.", "JSON-да иә/жоқ — тырнақшасыз true/false. 0 мен \"жоқ\" — бұл басқа."], see: SHOP },
    { id: "hit", level: 2, title: ["Сделать хит", "Хит қылу"],
      goal: ["Сделай флэт уайт (id 6) хитом продаж.", "Флэт уайтты (id 6) сатылым хиті қыл."],
      method: "PATCH", path: ["/site", "/products", "/6"], extraPath: ["/hit", "/7"],
      body: ['"hit": true'], extraBody: ['"hit": "true"', '"top": true'],
      learn: ["\"true\" в кавычках — это текст. Поле флага ждёт настоящий true.", "Тырнақшадағы \"true\" — мәтін. Жалауша өрісі нағыз true күтеді."], see: SHOP },
    { id: "product-reset", level: 2, title: ["Вернуть латте как было", "Латтені бұрынғыдай қайтару"],
      goal: ["Убери все свои изменения у латте (id 4) одним запросом.", "Латтедегі (id 4) барлық өзгерісіңді бір сұраныспен алып таста."],
      method: "DELETE", path: ["/site", "/products", "/4"], extraPath: ["/cart", "/reset"],
      learn: ["DELETE в /site удаляет только твои изменения — сам напиток остаётся в меню с исходными данными.", "/site-тағы DELETE тек сенің өзгерістеріңді өшіреді — сусынның өзі мәзірде бастапқы деректерімен қалады."], see: SHOP },

    // ---------- уровень 3: надписи, фото, большие изменения ----------
    { id: "photo", level: 3, title: ["Новое фото латте", "Латтенің жаңа суреті"],
      goal: ["Поставь латте (id 4) картинку тыквенного латте: img/pumpkin.svg.", "Латтеге (id 4) асқабақ латтесінің суретін қой: img/pumpkin.svg."],
      method: "PATCH", path: ["/site", "/products", "/4"], extraPath: ["/img", "/images"],
      body: ['"img": "img/pumpkin.svg"'], extraBody: ['"img": "pumpkin"', '"photo": "img/pumpkin.svg"'],
      learn: ["Картинка — адрес: img/… с сайта или полный https://… из интернета.", "Сурет — мекенжай: сайттағы img/… не интернеттегі толық https://…."], see: SHOP },
    { id: "text-one", level: 3, title: ["Заменить слово везде", "Сөзді барлық жерде ауыстыру"],
      goal: ["Пусть на всех страницах магазина вместо «Корзина» будет «Пакет».", "Дүкеннің барлық бетінде «Себет» орнына «Сөмке» болсын."],
      method: "PATCH", path: ["/site", "/texts"], extraPath: ["/products", "/text"],
      body: [['"Корзина": "Пакет"', '"Себет": "Сөмке"']], extraBody: [['"Пакет": "Корзина"', '"Сөмке": "Себет"'], ['"cart": "Пакет"', '"cart": "Сөмке"']],
      learn: ["Правило слова: слева — что сейчас написано на странице, справа — на что заменить.", "Сөз ережесі: сол жақта — бетте қазір жазылғаны, оң жақта — неге ауыстыру."], see: SHOP },
    { id: "text-two", level: 3, title: ["Две надписи одним запросом", "Бір сұраныспен екі жазу"],
      goal: ["Одним запросом: «Меню» → «Напитки» и «Избранное» → «Любимое».", "Бір сұраныспен: «Мәзір» → «Сусындар» және «Таңдаулы» → «Сүйікті»."],
      method: "PATCH", path: ["/site", "/texts"], extraPath: ["/menu", "/products"],
      body: [['"Меню": "Напитки"', '"Мәзір": "Сусындар"'], ['"Избранное": "Любимое"', '"Таңдаулы": "Сүйікті"']], extraBody: [['"Напитки": "Меню"', '"Сусындар": "Мәзір"'], ['"Акции": "Любимое"', '"Акциялар": "Сүйікті"']],
      learn: ["В одном теле можно передать сколько угодно пар «было»: «стало» — через запятую.", "Бір денеде «болған»: «болды» жұбын қанша болса да беруге болады — үтір арқылы."], see: SHOP },
    { id: "text-undo", level: 3, title: ["Отменить одно правило", "Бір ережені алып тастау"],
      goal: ["Верни слово «Корзина»: удали только это правило, остальные оставь.", "«Себет» сөзін қайтар: тек осы ережені өшір, қалғанын қалдыр."],
      method: "PATCH", path: ["/site", "/texts"], extraPath: ["/Корзина", "/reset"],
      body: [['"Корзина": null', '"Себет": null']], extraBody: [['"Корзина": ""', '"Себет": ""'], ['"Корзина": "Корзина"', '"Себет": "Себет"']],
      learn: ["null — «ничего»: правило удаляется. Пустая строка \"\" — это замена на пустоту.", "null — «ештеңе»: ереже өшеді. Бос жол \"\" — бос нәрсеге ауыстыру."], see: SHOP },
    { id: "image-rule", level: 3, title: ["Подменить картинку везде", "Суретті барлық жерде ауыстыру"],
      goal: ["Везде, где магазин показывает img/latte.svg, пусть будет img/cocoa.svg.", "Дүкен img/latte.svg көрсететін жердің бәрінде img/cocoa.svg болсын."],
      method: "PATCH", path: ["/site", "/images"], extraPath: ["/products", "/4"],
      body: ['"img/latte.svg": "img/cocoa.svg"'], extraBody: ['"img/cocoa.svg": "img/latte.svg"', '"img": "img/cocoa.svg"'],
      learn: ["/site/images меняет картинку на всех страницах, /site/products/{id} — только у одного напитка.", "/site/images суретті барлық бетте ауыстырады, /site/products/{id} — тек бір сусында."], see: SHOP },
    { id: "makeover", level: 3, title: ["Полная переделка напитка", "Сусынды толық өзгерту"],
      goal: ["Матча латте (id 12) одним запросом: название «Матча айс», цена 1990, картинка img/lavender.svg, хит продаж.", "Матча латтеге (id 12) бір сұраныспен: атауы «Матча айс», бағасы 1990, суреті img/lavender.svg, сатылым хиті."],
      method: "PATCH", path: ["/site", "/products", "/12"], extraPath: ["/matcha", "/texts"],
      body: ['"name": "Матча айс"', '"price": 1990', '"img": "img/lavender.svg"', '"hit": true'], extraBody: ['"price": "1990"', '"photo": "img/lavender.svg"', '"hit": "да"'],
      learn: ["Одним PATCH можно поменять сразу несколько полей. Если хоть одно поле неверное, сервер не меняет ничего и отвечает 400.", "Бір PATCH-пен бірнеше өрісті бірден өзгертуге болады. Бір өріс қате болса, сервер ештеңе өзгертпей, 400 қайтарады."], see: SHOP },
    { id: "texts-clear", level: 3, title: ["Убрать все правила надписей", "Жазулардың барлық ережесін алып тастау"],
      goal: ["Верни все слова на страницах, удалив все правила надписей сразу.", "Барлық ережені бірден өшіріп, беттердегі сөздерді қайтар."],
      method: "DELETE", path: ["/site", "/texts"], extraPath: ["/images", "/all"],
      learn: ["DELETE /site/texts удаляет все правила слов. Картинки и товары остаются.", "DELETE /site/texts сөз ережелерінің бәрін өшіреді. Суреттер мен тауарлар қалады."], see: SHOP },
    { id: "site-reset", level: 3, title: ["Вернуть магазин как был", "Дүкенді бұрынғыдай қайтару"],
      goal: ["Одним запросом убери все свои изменения: товары, надписи, картинки, корзину и заказы.", "Бір сұраныспен барлық өзгерісіңді алып таста: тауарлар, жазулар, суреттер, себет пен тапсырыстар."],
      method: "POST", path: ["/site", "/reset"], extraPath: ["/products", "/all"],
      learn: ["Сброс — это действие, а не удаление одного ресурса, поэтому здесь POST на /site/reset.", "Тазарту — бір ресурсты өшіру емес, әрекет, сондықтан мұнда /site/reset-ке POST."], see: SHOP },
  ];

  // Перемешать слова одинаково при каждом открытии, чтобы порядок кнопок не подсказывал ответ.
  function shuffle(list, seed) {
    let h = 0;
    for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return list.map((x, i) => [x, ((h + i * 2654435761) >>> 0) % 997]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  }

  function mount(el, opt) {
    if (!el) return;
    const kz = Boolean(opt.kz);
    const tr = (ru, k) => (kz ? k : ru);
    const pick = v => (Array.isArray(v) ? (kz ? v[1] : v[0]) : v);
        const base = `${opt.host}/1.5/${opt.student}`;
    const done = new Set(load());
    let level = 1, current = TASKS[0].id;
    const state = {};
    const get = id => (state[id] = state[id] || { method: "", path: [], body: [], result: null, hint: false });

    function words(t) {
      return {
        path: shuffle([...t.path, ...t.extraPath], t.id + "p"),
        body: shuffle([...(t.body || []), ...(t.extraBody || [])].map(pick), t.id + "b"),
      };
    }
    function bodyJson(list) { return list.length ? "{\n  " + list.join(",\n  ") + "\n}" : ""; }

    function check(t, s) {
      if (!s.method) return ["warn", tr("Выбери метод.", "Әдісті таңда.")];
      if (s.method !== t.method) return ["bad", tr("Метод не подходит. Подумай: ты читаешь, добавляешь, меняешь или удаляешь?", "Әдіс сәйкес емес. Ойлан: оқисың ба, қосасың ба, өзгертесің бе, өшіресің бе?")];
      if (s.path.join("") !== t.path.join("")) return ["bad", tr("Адрес не тот: проверь, все ли части на месте, их порядок и нет ли лишней.", "Мекенжай дұрыс емес: бөліктердің бәрі бар ма, реті дұрыс па, артығы жоқ па — тексер.")];
      const need = (t.body || []).map(pick);
      if (!need.length && s.body.length) return ["bad", tr("Этому запросу тело не нужно — убери поля.", "Бұл сұранысқа дене керек емес — өрістерді алып таста.")];
      if (need.length && (s.body.length !== need.length || need.some(x => !s.body.includes(x)))) return ["bad", tr("В теле что-то не так: лишнее поле, неверное значение или чего-то не хватает.", "Денеде бір нәрсе дұрыс емес: артық өріс, қате мән немесе бірдеңе жетпейді.")];
      return ["good", ""];
    }

    function render() {
      const t = TASKS.find(x => x.id === current);
      const s = get(t.id);
      const w = words(t);
      const levelTasks = TASKS.filter(x => x.level === level);
      const lv = LEVELS.find(x => x.id === level);
      const ok = s.result && s.result[0] === "good";
      const body = bodyJson(s.body);
      const slot = (v, ph) => (v ? esc(v) : `<span class="ab-slot">${ph}</span>`);
      el.innerHTML = `
        <h2>${tr("Конструктор запросов", "Сұраныс құрастырғышы")}</h2>
        <p class="as-hint">${tr("Собери запрос из слов: метод, части адреса и поля тела. Собранный запрос скопируй в Bruno и отправь — результат смотри в своём магазине qala coffe. Адрес — без номера пары: там нет учебных багов, а корзина и магазин те же.", "Сұранысты сөздерден құрастыр: әдіс, мекенжай бөліктері және дене өрістері. Құрастырылған сұранысты Bruno-ға көшіріп, жібер — нәтижені өз qala coffe дүкеніңнен қара. Мекенжай — сабақ нөмірінсіз: онда оқу багтары жоқ, ал себет пен дүкен сол біреу.")}</p>
        <details class="ab-bruno"><summary>${tr("Как отправить собранный запрос в Bruno", "Құрастырылған сұранысты Bruno-да қалай жіберу")}</summary><ol>
          <li>${tr("Слева от строки адреса выбери метод: GET, POST, PUT, PATCH или DELETE.", "Мекенжай жолының сол жағында әдісті таңда: GET, POST, PUT, PATCH не DELETE.")}</li>
          <li>${tr("Вставь адрес в строку адреса.", "Мекенжайды мекенжай жолына қой.")}</li>
          <li>${tr("Вкладка <b>Headers</b> → добавь строку: имя <code>X-Api-Key</code>, значение — твой ключ.", "<b>Headers</b> қойындысы → жол қос: аты <code>X-Api-Key</code>, мәні — сенің кілтің.")}</li>
          <li>${tr("Вкладка <b>Auth</b> — оставь <b>No Auth</b>: ключ уже стоит в Headers.", "<b>Auth</b> қойындысы — <b>No Auth</b> қалдыр: кілт Headers-те тұр.")}</li>
          <li>${tr("Если у запроса есть тело: вкладка <b>Body</b> → справа выбери <b>JSON</b> → вставь тело.", "Сұраныстың денесі болса: <b>Body</b> қойындысы → оң жақтан <b>JSON</b> таңда → денені қой.")}</li>
          <li>${tr("Нажми <b>Send</b>.", "<b>Send</b> бас.")}</li></ol></details>
        <div class="as-tabs ab-levels" role="tablist">${LEVELS.map(l => {
          const all = TASKS.filter(x => x.level === l.id), n = all.filter(x => done.has(x.id)).length;
          return `<button type="button" class="as-tab${l.id === level ? " on" : ""}" data-level="${l.id}">${l.id}. ${esc(pick(l.title))} <small>${n}/${all.length}</small></button>`;
        }).join("")}</div>
        <p class="as-hint">${esc(pick(lv.lead))}</p>
        <div class="ab-tasks">${levelTasks.map(x => `<button type="button" class="ab-task${x.id === current ? " on" : ""}${done.has(x.id) ? " done" : ""}" data-task="${x.id}">${done.has(x.id) ? "✓ " : ""}${esc(pick(x.title))}</button>`).join("")}</div>
        <div class="ab-card">
          <h3>${esc(pick(t.title))}</h3>
          <p class="ab-goal">${esc(pick(t.goal))}</p>
          <div class="ab-request" aria-live="polite">
            <div class="ab-line"><b class="ab-method">${slot(s.method, tr("метод?", "әдіс?"))}</b> <span class="ab-url">${esc(base)}${s.path.map((p, i) => `<button type="button" class="ab-placed" data-unpath="${i}" title="${tr("Убрать", "Алып тастау")}">${esc(p)}</button>`).join("")}${s.path.length ? "" : `<span class="ab-slot">/…</span>`}</span></div>
            <div class="ab-line ab-header">X-Api-Key: ${esc(opt.key)} <span class="ab-fixed">${tr("уже стоит", "тұр")}</span></div>
            <div class="ab-line ab-body">${s.body.length ? `{<br>${s.body.map((b, i) => `&nbsp;&nbsp;<button type="button" class="ab-placed" data-unbody="${i}" title="${tr("Убрать", "Алып тастау")}">${esc(b)}</button>${i < s.body.length - 1 ? "," : ""}`).join("<br>")}<br>}` : `<span class="ab-slot">${tr("тело (если нужно)", "дене (керек болса)")}</span>`}</div>
          </div>
          <div class="ab-bank"><span class="ab-bank-label">${tr("Метод", "Әдіс")}</span>${METHODS.map(m => `<button type="button" class="ab-word ab-m${s.method === m ? " used" : ""}" data-method="${m}">${m}</button>`).join("")}</div>
          <div class="ab-bank"><span class="ab-bank-label">${tr("Адрес", "Мекенжай")}</span>${w.path.map(p => `<button type="button" class="ab-word" data-path="${esc(p)}">${esc(p)}</button>`).join("")}</div>
          ${w.body.length ? `<div class="ab-bank"><span class="ab-bank-label">${tr("Тело", "Дене")}</span>${w.body.map(b => `<button type="button" class="ab-word${s.body.includes(b) ? " used" : ""}" data-body="${esc(b)}">${esc(b)}</button>`).join("")}</div>` : ""}
          <p class="ab-actions"><button type="button" class="btn" data-act="check">${tr("Проверить", "Тексеру")}</button>
            <button type="button" class="btn btn-ghost" data-act="clear">${tr("Начать заново", "Қайта бастау")}</button>
            ${t.hint ? `<button type="button" class="btn btn-ghost" data-act="hint">${tr("Подсказка", "Кеңес")}</button>` : ""}</p>
          ${s.hint && t.hint ? `<p class="as-hint">💡 ${esc(pick(t.hint))}</p>` : ""}
          ${s.result && !ok ? `<div class="as-note as-${s.result[0]}">${esc(s.result[1])}</div>` : ""}
          ${ok ? `<div class="as-note as-good"><b>${tr("Запрос собран верно.", "Сұраныс дұрыс құрастырылды.")}</b> ${esc(pick(t.learn))}
            <p class="ab-copy"><button type="button" class="btn" data-copy="url">${tr("Копировать адрес", "Мекенжайды көшіру")}</button>
            ${body ? `<button type="button" class="btn" data-copy="body">${tr("Копировать тело", "Денені көшіру")}</button>` : ""}
            <button type="button" class="btn btn-ghost" data-copy="key">${tr("Копировать ключ", "Кілтті көшіру")}</button></p>
            <p class="ab-see">${tr("Отправь в Bruno.", "Bruno-да жібер.")} ${esc(pick(t.see))}</p>
            ${next(t) ? `<p><button type="button" class="btn btn-ghost" data-task="${next(t).id}">${tr("Следующее задание →", "Келесі тапсырма →")}</button></p>` : ""}</div>` : ""}
        </div>`;
    }
    function next(t) { const i = TASKS.indexOf(t); return TASKS[i + 1] || null; }

    async function copy(value, btn) {
      try { await navigator.clipboard.writeText(value); } catch (_) {
        const a = document.createElement("textarea"); a.value = value; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove();
      }
      const was = btn.textContent;
      btn.textContent = tr("Скопировано ✓", "Көшірілді ✓");
      setTimeout(() => { btn.textContent = was; }, 1500);
    }

    el.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b || !el.contains(b)) return;
      const t = TASKS.find(x => x.id === current), s = get(t.id);
      const d = b.dataset;
      if (d.level) { level = Number(d.level); current = TASKS.find(x => x.level === level).id; }
      else if (d.task) { current = d.task; level = TASKS.find(x => x.id === current).level; }
      else if (d.method) { s.method = s.method === d.method ? "" : d.method; s.result = null; }
      else if (d.path) { if (s.path.length < 6) s.path.push(d.path); s.result = null; }
      else if (d.unpath) { s.path.splice(Number(d.unpath), 1); s.result = null; }
      else if (d.body) { const i = s.body.indexOf(d.body); if (i >= 0) s.body.splice(i, 1); else s.body.push(d.body); s.result = null; }
      else if (d.unbody) { s.body.splice(Number(d.unbody), 1); s.result = null; }
      else if (d.act === "clear") { state[t.id] = null; }
      else if (d.act === "hint") { s.hint = !s.hint; }
      else if (d.act === "check") {
        s.result = check(t, s);
        if (s.result[0] === "good" && !done.has(t.id)) { done.add(t.id); store([...done]); }
      }
      else if (d.copy) { copy(d.copy === "url" ? base + s.path.join("") : d.copy === "key" ? opt.key : bodyJson(s.body), b); return; }
      else return;
      render();
    });
    render();
  }

  root.QAApiBuilder = { mount, tasks: TASKS };
})(window);
