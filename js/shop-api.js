/* Режим API магазина qala coffe (с 14.12.2026). Магазин один на весь QA Portal: режим API включён везде, где студент
   вошёл в профиль (api-state.html → qc_api_profile), — и по ссылке с пары, и по кнопке «qala coffe» в верхней панели.
   Учебный API пар 10–13 — версия 1.5, поэтому данные с сервера показываются в версии 1.5; в 1.0 и 2.0 полоса
   предлагает перейти на 1.5. Пара (10–13) хранится в localStorage qc_api_pair: её ставит ссылка ?api=<пара>
   или выбор пары в полосе. Выход из профиля на api-state.html выключает режим API.
   В режиме API:
   - корзина, заказы и изменения товаров читаются с сервера студента (GET /site) и пишутся туда же (PUT /site/cart,
     /site/orders) — через QAVersions (versions.js → window.__qaApiStore);
   - правила с сервера меняют на страницах любые слова (texts) и картинки (images);
   - WebSocket /live: изменение из Bruno появляется в магазине сразу, без опроса сервера.
   Без профиля магазин обычный (пары 1–9, автотесты пары 14). Во встроенном окне (iframe) режим не включается. */
(function (root) {
  'use strict';
  const q = new URLSearchParams(location.search);
  const ss = {
    get: k => { try { return sessionStorage.getItem(k); } catch (_) { return null; } },
    set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (_) { /* unavailable */ } },
  };
  const ls = {
    get: (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch (_) { return f; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* full or unavailable */ } },
  };
  const PAIRS = [10, 11, 12, 13];
  const want = Number(q.get('api'));
  if (PAIRS.includes(want)) ls.set('qc_api_pair', want);
  const host = q.get('apihost');
  if (host !== null) ss.set('qc_api_host', /^http:\/\/127\.0\.0\.1:\d+$/.test(host) ? host : null); // проверка на своём ПК
  let embedded = false;
  try { embedded = window.parent !== window; } catch (_) { embedded = true; }
  if (embedded) return;
  const p = ls.get('qc_api_profile', null);
  const profile = p && /^[a-z0-9]{2,24}$/.test(p.name) && p.variant >= 1 && p.variant <= 20 && /^qk-/.test(p.key) ? p : null;
  if (!profile && !PAIRS.includes(want)) return; // не вошёл — обычный магазин; полоса «войди» только по ссылке с пары
  const stored = Number(ls.get('qc_api_pair', 10));
  const pair = PAIRS.includes(stored) ? stored : 10;
  const version = root.QAVersions ? root.QAVersions.current : '1.5';
  const API_VERSION = '1.5';

  const HOST = ss.get('qc_api_host') || 'https://qala-api.lilguntrap.workers.dev';
  const kz = () => ls.get('qc_lang', 'ru') === 'kz';
  const tr = (ru, k) => (kz() ? k : ru);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const here = params => { const u = new URL(location.href); for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v); return u.pathname.split('/').pop() + u.search; };
  const loginUrl = `api-state.html?pair=${pair}&v=${profile ? profile.variant : 1}&back=shop`;

  /* ---------- полоса режима API ---------- */
  let liveKind = 'wait', note = '';
  function bar() {
    let el = document.getElementById('qc-api-bar');
    if (!el) {
      el = document.createElement('div');
      el.id = 'qc-api-bar';
      el.setAttribute('data-qc-api', '');
      document.body.prepend(el);
    }
    const live = liveKind === 'on' ? tr('● обновляется сама', '● өзі жаңарады')
      : liveKind === 'wait' ? tr('○ подключаюсь…', '○ қосылып жатырмын…') : tr('○ связь прервалась — нажми F5', '○ байланыс үзілді — F5 бас');
    const pairs = PAIRS.map(n => (n === pair ? `<b class="qc-api-pair">${n}</b>` : `<a class="qc-api-pair" href="${esc(here({ api: n }))}">${n}</a>`)).join('');
    const who = profile ? `<b>API</b> · ${esc(profile.name)} · ${tr('вариант', 'нұсқа')} ${profile.variant}` : '';
    if (!profile) {
      el.innerHTML = `<span><b>API</b> · ${tr('войди в профиль — тогда магазин покажет твои данные с сервера', 'профиліңе кір — сонда дүкен сервердегі деректеріңді көрсетеді')}</span>
         <span class="qc-api-links"><a href="${loginUrl}">${tr('Войти', 'Кіру')}</a></span>`;
    } else if (version !== API_VERSION) {
      el.innerHTML = `<span>${who} · ${tr(`твои данные с сервера — в версии ${API_VERSION}`, `сервердегі деректерің — ${API_VERSION} нұсқасында`)}</span>
         <span class="qc-api-links"><a href="${esc(here({ version: API_VERSION }))}">${tr(`Перейти на ${API_VERSION}`, `${API_VERSION} нұсқасына өту`)}</a><a href="api-state.html?pair=${pair}&v=${profile.variant}">${tr('Ключ и профиль', 'Кілт пен профиль')}</a></span>`;
    } else {
      el.innerHTML = `<span>${who} · ${tr('пара', 'сабақ')} <span class="qc-api-pairs">${pairs}</span> · <span class="qc-api-live qc-api-${liveKind}">${live}</span>${note ? ` · <span class="qc-api-note">${esc(note)}</span>` : ''}</span>
         <span class="qc-api-links"><a href="api-state.html?pair=${pair}&v=${profile.variant}">${tr('Ключ и профиль', 'Кілт пен профиль')}</a></span>`;
    }
  }
  const style = document.createElement('style');
  style.textContent = `#qc-api-bar{position:sticky;top:0;z-index:1000;display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:space-between;align-items:center;padding:7px 16px;background:#1f1a2e;color:#f4f0ff;font:14px/1.4 "Segoe UI",Arial,sans-serif}
#qc-api-bar a{color:#cfc2ff;margin-left:14px}#qc-api-bar .qc-api-on{color:#7be3a4}#qc-api-bar .qc-api-off{color:#ffcf7a}#qc-api-bar .qc-api-note{color:#ffcf7a}
#qc-api-bar .qc-api-pairs{display:inline-flex;gap:4px}#qc-api-bar .qc-api-pair{display:inline-block;min-width:26px;margin:0;padding:0 5px;border-radius:5px;text-align:center}#qc-api-bar b.qc-api-pair{background:#cfc2ff;color:#1f1a2e}#qc-api-bar a.qc-api-pair{margin:0;border:1px solid #4a4166;text-decoration:none}`;
  document.head.appendChild(style);
  document.addEventListener('DOMContentLoaded', bar);
  if (!profile || version !== API_VERSION) return;

  /* ---------- данные с сервера ---------- */
  const base = `${HOST}${pair === 10 ? '' : '/p' + pair}/${API_VERSION}/v${profile.variant}-${profile.name}`;
  const cacheKey = `qc_apicache_p${pair}_v${profile.variant}-${profile.name}`;
  const client = ss.get('qc_api_client') || Math.random().toString(36).slice(2, 12);
  ss.set('qc_api_client', client);
  const STORE_KEYS = { qc_cart: 'cart', qc_orders: 'orders', qc_product_overrides: 'products' };
  const clone = x => JSON.parse(JSON.stringify(x));
  let state = ls.get(cacheKey, { cart: [], orders: [], products: {}, texts: {}, images: {} });
  const headers = extra => ({ 'X-Api-Key': profile.key, 'X-Client-Id': client, ...extra });

  const timers = {};
  root.__qaApiStore = {
    has: key => key in STORE_KEYS,
    read: (key, fallback) => (state[STORE_KEYS[key]] === undefined ? fallback : clone(state[STORE_KEYS[key]])),
    write: (key, value) => {
      const field = STORE_KEYS[key];
      state[field] = clone(value);
      ls.set(cacheKey, state);
      if (field === 'products') return; // товары меняются только через API
      clearTimeout(timers[field]);
      timers[field] = setTimeout(() => push(field), 250);
    },
  };
  async function push(field) {
    try {
      const r = await fetch(`${base}/site/${field}`, { method: 'PUT', headers: headers({ 'Content-Type': 'application/json' }), body: JSON.stringify(state[field]) });
      note = r.ok ? '' : tr(`сервер не сохранил (${r.status})`, `сервер сақтамады (${r.status})`);
    } catch (_) { note = tr('нет связи — изменение не сохранено', 'байланыс жоқ — өзгеріс сақталмады'); }
    bar();
  }
  async function load() {
    try {
      const r = await fetch(`${base}/site`, { headers: headers(), cache: 'no-store' });
      if (!r.ok) { note = r.status === 401 || r.status === 403 ? tr('ключ не подошёл — войди в профиль заново', 'кілт жарамады — профиліңе қайта кір') : tr(`сервер ответил ${r.status}`, `сервер ${r.status} жауап берді`); bar(); return; }
      const b = await r.json();
      state = { cart: b.cart || [], orders: b.orders || [], products: b.products || {}, texts: b.texts || {}, images: b.images || {} };
      ls.set(cacheKey, state);
      note = '';
      root.QAApplyOverrides?.();
      root.QAShop?.refresh();
      rules();
      bar();
    } catch (_) { note = tr('нет связи с сервером', 'сервермен байланыс жоқ'); bar(); }
  }

  /* ---------- замена слов и картинок ---------- */
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA']);
  // меняется только магазин: навигация портала, требования «Как должно быть», полоса версии и полоса API — нет
  const KEEP = '[data-qc-api], .portal-shell, .coffee-docs, .standbar, dialog';
  const ATTRS = ['placeholder', 'title', 'alt', 'aria-label'];
  const origText = new WeakMap(), setText = new WeakMap(), origAttr = new WeakMap(), origSrc = new WeakMap(), setSrc = new WeakMap();
  let titleOrig = null, titleSet = null;
  const swap = (s, list) => list.reduce((out, [from, to]) => (out.includes(from) ? out.split(from).join(to) : out), s);
  function replaceText(node, list) {
    const cur = node.nodeValue;
    if (setText.get(node) !== cur) origText.set(node, cur);
    const out = swap(origText.get(node), list);
    if (out !== cur) node.nodeValue = out;
    setText.set(node, out);
  }
  function replaceAttrs(el, list) {
    let saved = origAttr.get(el);
    if (!saved) { saved = {}; origAttr.set(el, saved); }
    const names = el.tagName === 'INPUT' && /^(button|submit|reset)$/i.test(el.type) ? [...ATTRS, 'value'] : ATTRS;
    for (const a of names) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a);
      if (!saved[a] || saved[a].set !== cur) saved[a] = { orig: cur };
      const out = swap(saved[a].orig, list);
      if (out !== cur) el.setAttribute(a, out);
      saved[a].set = out;
    }
  }
  function replaceImage(img, pics) {
    const cur = img.getAttribute('src') || '';
    if (setSrc.get(img) !== cur) origSrc.set(img, cur);
    const from = origSrc.get(img);
    const hit = pics.find(([k]) => from === k || from.endsWith('/' + k) || from.split('?')[0].endsWith(k));
    const out = hit ? hit[1] : from;
    if (out !== cur) img.setAttribute('src', out);
    setSrc.set(img, out);
  }
  let busy = false;
  function rules() {
    if (busy || !document.body) return;
    busy = true;
    try {
      const list = Object.entries(state.texts || {}).filter(([k]) => k);
      const pics = Object.entries(state.images || {});
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode: n => (n.nodeType === 1 && (SKIP.has(n.tagName) || n.matches(KEEP)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
      });
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (n.nodeType === 3) { if (n.nodeValue.trim()) replaceText(n, list); continue; }
        replaceAttrs(n, list);
        if (n.tagName === 'IMG') replaceImage(n, pics);
      }
      if (document.title !== titleSet) titleOrig = document.title;
      titleSet = swap(titleOrig, list);
      if (document.title !== titleSet) document.title = titleSet;
    } finally { busy = false; }
  }
  let queued = false;
  const observer = new MutationObserver(() => {
    if (busy || queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; rules(); });
  });

  /* ---------- живое обновление ---------- */
  let ws = null, ping = 0, retries = 0;
  function connect() {
    if (!('WebSocket' in window)) { liveKind = 'off'; bar(); return; }
    const sock = new WebSocket(base.replace(/^http/, 'ws') + '/live?key=' + encodeURIComponent(profile.key));
    ws = sock;
    liveKind = 'wait'; bar();
    sock.onopen = () => { retries = 0; liveKind = 'on'; bar(); ping = setInterval(() => { if (sock.readyState === 1) sock.send('ping'); }, 45000); };
    sock.onmessage = e => {
      if (e.data === 'pong') return;
      let m = null;
      try { m = JSON.parse(e.data); } catch (_) { return; }
      if (m && m.type === 'changed' && m.client !== client) load();
    };
    sock.onclose = () => {
      clearInterval(ping);
      if (ws !== sock) return;
      ws = null; liveKind = 'off'; bar();
      if (retries < 4 && !document.hidden) setTimeout(() => { if (!ws) { connect(); load(); } }, 2000 * 2 ** retries++);
    };
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !ws) { retries = 0; connect(); load(); } });

  document.addEventListener('DOMContentLoaded', () => {
    rules();
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['src', ...ATTRS, 'value'] });
    new MutationObserver(() => { if (document.title !== titleSet) rules(); }).observe(document.querySelector('title') || document.head, { childList: true, subtree: true, characterData: true });
    load();
    connect();
  });
})(window);
