// Учебный API qala coffe в облаке (Cloudflare Workers) — для Bruno на парах 10–13.
// Тот же контракт и тот же код, что в учебной модели магазина (js/labs/store.js), но данные хранятся на сервере:
// у каждого студента своё хранилище (Durable Object) по адресу /<версия>/<ключ студента>/…
// Ключ: v<вариант 1–20>-<имя латиницей>, например https://<host>/1.5/v7-aruzhan/products/3
// Пары 11–13 идут с приставкой пары: https://<host>/p11/1.5/v7-aruzhan/cart — приставка включает только баги варианта
// этой пары (lessons.js). Хранилище у студента одно на все пары: корзина, заказы и цены общие — тот же магазин на сайте.
import QAStore from '../../js/labs/store.js';
import seed from './seed.json';
import { PAIR10 } from './lesson-bugs.js';
import { handleLesson } from './lessons.js';
import { handleAccount, checkKey, checkMentorKey } from './accounts.js';
import { ANSWERS } from './mentor/index.js';
import { handleSite } from './site.js';
export { Account } from './accounts.js';

const VERSIONS = new Set(['1.5', '2.0']);
const STUDENT = /^v(?:[1-9]|1\d|20)-[a-z0-9]{2,24}$/;
const KEYS = ['qc_cart', 'qc_product_overrides', 'qc_orders', 'qc_tokens', 'qc_first_qty', 'qc_texts', 'qc_images'];
const PAIRS = new Set(['p11', 'p12', 'p13']);
const MAX_BODY = 10000;
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Api-Key, X-Admin-Key, X-Client-Id, X-Mentor-Key',
  'Access-Control-Max-Age': '86400',
  'Access-Control-Expose-Headers': 'X-Request-Id',
};
const json = (status, body, headers = {}) => new Response(body == null ? null : JSON.stringify(body, null, 2), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS, ...headers },
});
const fail = (status, code, message) => json(status, { error: { code, message } });
const ENDPOINTS = [
  'GET /products?q=&category=', 'GET /products/{id}?lang=ru|kz', 'PATCH /products/{id}',
  'GET /cart', 'DELETE /cart', 'POST /cart/items', 'PATCH /cart/items/{lineId}', 'DELETE /cart/items/{lineId}',
  'GET /orders', 'POST /session/reset',
  'GET /site — your shop: products, texts, images (needs X-Api-Key)',
];
const PROFILE = 'Every request needs header X-Api-Key: <your key>. Get the key on https://digital-college-qa.github.io/qa-portal/api-state.html';
const ACCOUNT = ['POST /account/register {name, variant, password, group}', 'POST /account/login {name, password}', 'GET /account/me (X-Api-Key)'];
const AUTH = ['POST /auth/login', 'PATCH /products/{id} — only with Authorization: Bearer <token> of an administrator'];

// Ответы ментора по паре: только с ключом ментора (профиль с ролью admin). Данные — src/mentor/, не в git.
async function mentor(req, env, segments) {
  if (req.method !== 'GET' || segments[1] !== 'answers' || segments.length !== 3) return fail(404, 'NOT_FOUND', 'Use GET /mentor/answers/<pair>');
  if (!(await checkMentorKey(env, req.headers.get('X-Mentor-Key')))) return fail(403, 'MENTOR_ONLY', 'Mentor only');
  const data = ANSWERS[Number(segments[2])];
  return data ? json(200, data) : fail(404, 'NO_ANSWERS', 'No answers for this pair yet');
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url);
    const segments = url.pathname.split('/').filter(Boolean);
    const pair = PAIRS.has(segments[0]) ? Number(segments.shift().slice(1)) : 0;
    if (!pair && segments[0] === 'account') return handleAccount(req, env, segments[1], { json, fail });
    if (!pair && segments[0] === 'mentor') return mentor(req, env, segments);
    const [version, student, ...rest] = segments;
    if (!version) {
      return json(200, {
        service: 'qala coffe training API',
        address: `${url.origin}/1.5/v7-aruzhan/products/3`,
        rule: 'Path: /<version 1.5 or 2.0>/v<your variant 1-20>-<your name in latin letters>/<endpoint>',
        lessons: 'Pairs 11-13 start the path with the pair: /p11/1.5/v7-aruzhan/cart (same cart and shop, only the lesson rules change)',
        endpoints: ENDPOINTS,
        key: PROFILE,
        account: ACCOUNT,
      });
    }
    if (!VERSIONS.has(version)) return fail(404, 'UNKNOWN_VERSION', 'Use /1.5/ or /2.0/ at the start of the path');
    if (!student || !STUDENT.test(student)) {
      return fail(400, 'INVALID_STUDENT', 'After the version write v<variant 1-20>-<name in small latin letters>, e.g. /1.5/v7-aruzhan/products/3');
    }
    if (rest[0] === 'live' && rest.length === 1) return live(req, env, url, student, version);
    if (rest[0] === 'site' && !req.headers.get('X-Api-Key')) return fail(401, 'API_KEY_REQUIRED', PROFILE);
    const denied = await checkOwner(req, env, student);
    if (denied) return denied;
    if (!rest.length) return json(200, { ...(pair ? { pair } : {}), version, student, endpoints: pair >= 12 ? [...ENDPOINTS, ...AUTH] : ENDPOINTS });
    const size = Number(req.headers.get('Content-Length') || 0);
    if (size > MAX_BODY) return fail(413, 'BODY_TOO_LARGE', 'Body must be smaller than 10 KB');
    const stub = env.STUDENT.get(env.STUDENT.idFromName(`${version}/${student}`)); // одно хранилище на все пары
    const inner = new Request(`https://student/${rest.join('/')}${url.search}`, {
      method: req.method,
      headers: {
        'X-QA-Version': version, 'X-QA-Student': student, 'X-QA-Pair': String(pair), 'Content-Type': 'application/json',
        ...(req.headers.get('X-Client-Id') ? { 'X-Client-Id': req.headers.get('X-Client-Id').slice(0, 40) } : {}),
        ...(req.headers.get('Authorization') ? { Authorization: req.headers.get('Authorization') } : {}),
      },
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : await req.text(),
    });
    const res = await stub.fetch(inner);
    const bug = !pair && version === '1.5' && req.method === 'GET' && rest[0] === 'products' ? PAIR10[Number(student.slice(1, student.indexOf('-')))] : null;
    return bug ? withBug(bug, res, rest, url, stub) : res;
  },
};

// Живое обновление: страница «Мои данные в API» держит WebSocket к хранилищу студента и узнаёт об изменениях сразу.
// Браузер не умеет ставить заголовки WebSocket, поэтому ключ — в адресе (?key=); без ключа соединения нет.
async function live(req, env, url, student, version) {
  if (req.headers.get('Upgrade') !== 'websocket') return fail(426, 'WEBSOCKET_ONLY', 'Open this address as a WebSocket');
  const owner = await checkKey(env, url.searchParams.get('key'));
  if (!owner) return fail(401, 'API_KEY_INVALID', 'The key is wrong. Copy it again from your profile page');
  if (`v${owner.variant}-${owner.name}` !== student) return fail(403, 'NOT_YOUR_DATA', 'Your key opens only your own data');
  return env.STUDENT.get(env.STUDENT.idFromName(`${version}/${student}`)).fetch(req);
}

// Личный ключ: X-Api-Key открывает только данные своего профиля (v<вариант>-<имя>).
// Пока REQUIRE_KEY не '1', запрос без ключа проходит, как раньше (переходный режим); неверный или чужой ключ — нет.
async function checkOwner(req, env, student) {
  const key = req.headers.get('X-Api-Key');
  if (!key) return env.REQUIRE_KEY === '1' ? fail(401, 'API_KEY_REQUIRED', PROFILE) : null;
  const owner = await checkKey(env, key);
  if (!owner) return fail(401, 'API_KEY_INVALID', 'The key is wrong. Copy it again from your profile page');
  const mine = `v${owner.variant}-${owner.name}`;
  if (mine !== student) return fail(403, 'NOT_YOUR_DATA', `Your key opens only your own data: /…/${mine}/`);
  return null;
}

// Нарушение варианта (пара 10) накладывается на уже готовый ответ хранилища.
async function withBug(bug, res, rest, url, stub) {
  if (bug.delay) await new Promise(r => setTimeout(r, bug.delay));
  let status = res.status, body = await res.json();
  const id = Number(rest[1]);
  if (rest.length === 2 && status === 404 && body?.error?.code === 'PRODUCT_NOT_FOUND' && bug.missing) [status, body] = bug.missing();
  if (rest.length === 2 && status === 200 && url.searchParams.has('lang') && bug.card) bug.card(body, seed['1.5'].find(p => p.id === id));
  if (rest.length === 1 && status === 200 && url.searchParams.get('q') && bug.search) {
    const all = await (await stub.fetch(new Request('https://student/products', { headers: { 'X-QA-Version': '1.5' } }))).json();
    body.items = bug.search(body.items, all.items);
  }
  const headers = { 'X-Request-Id': res.headers.get('X-Request-Id') };
  if (bug.noRequestId) delete headers['X-Request-Id'];
  if (bug.contentType) headers['Content-Type'] = bug.contentType;
  const out = json(status, body, headers);
  if (bug.noRequestId) out.headers.delete('X-Request-Id');
  return out;
}

// Хранилище одного студента: корзина, изменённые цены, заказы.
const WATCHED = new Set(['qc_cart', 'qc_product_overrides', 'qc_orders', 'qc_texts', 'qc_images']);
export class Student {
  constructor(state) {
    this.state = state;
    this.storage = state.storage;
    // «ping» от страницы отвечается без пробуждения хранилища (WebSocket Hibernation).
    try { state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); } catch { /* old runtime */ }
  }
  async fetch(req) {
    if (req.headers.get('Upgrade') === 'websocket') {
      const [client, server] = Object.values(new WebSocketPair());
      this.state.acceptWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }
    const version = req.headers.get('X-QA-Version');
    const pair = Number(req.headers.get('X-QA-Pair') || 0);
    const student = req.headers.get('X-QA-Student') || '';
    const url = new URL(req.url);
    const body = await req.text();
    if (body.length > MAX_BODY) return fail(413, 'BODY_TOO_LARGE', 'Body must be smaller than 10 KB');
    const saved = await this.storage.get(KEYS);
    const data = { qc_version: version };
    for (const [k, v] of saved) data[k] = v;
    const dirty = new Set();
    const store = QAStore.createStore({
      read: (k, fallback) => (k in data ? JSON.parse(JSON.stringify(data[k])) : fallback),
      write: (k, v) => { data[k] = v; dirty.add(k); },
      seed: seed[version],
      lessonBugs: false,
    });
    const requestId = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    let result;
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'site') {
      let parsed = {};
      try { parsed = body ? JSON.parse(body) : {}; } catch { parsed = null; }
      result = handleSite({
        method: req.method, parts, json: parsed,
        read: (k, fallback) => (k in data ? JSON.parse(JSON.stringify(data[k])) : fallback),
        write: (k, v) => { data[k] = v; dirty.add(k); },
      });
    } else if (pair) {
      let parsed = {};
      try { parsed = body ? JSON.parse(body) : {}; } catch { parsed = null; }
      result = handleLesson({
        method: req.method, path: url.pathname + url.search, parts: url.pathname.split('/').filter(Boolean),
        json: parsed, bodyText: body, auth: req.headers.get('Authorization'), requestId, store,
        read: (k, fallback) => (k in data ? JSON.parse(JSON.stringify(data[k])) : fallback),
        write: (k, v) => { data[k] = v; dirty.add(k); },
      }, pair, Number(student.slice(1, student.indexOf('-'))));
    } else {
      result = store.handle({ method: req.method, path: url.pathname + url.search, body, requestId });
    }
    if (dirty.size) {
      await this.storage.put(Object.fromEntries([...dirty].map(k => [k, data[k]])));
      const keys = [...dirty].filter(k => WATCHED.has(k));
      if (keys.length) this.notify({ type: 'changed', keys, method: req.method, path: url.pathname, status: result.status, client: req.headers.get('X-Client-Id') || '' });
    }
    return json(result.status, result.status === 204 ? null : result.body, { 'X-Request-Id': requestId });
  }
  notify(message) {
    const text = JSON.stringify(message);
    for (const ws of this.state.getWebSockets()) { try { ws.send(text); } catch { /* closed */ } }
  }
  webSocketMessage() { /* страница ничего не присылает, кроме ping (отвечается автоматически) */ }
  webSocketClose(ws, code) { try { ws.close(code === 1005 ? 1000 : code, 'closed'); } catch { /* already closed */ } }
  webSocketError(ws) { try { ws.close(1011, 'error'); } catch { /* already closed */ } }
}
