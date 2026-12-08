// Учебный API qala coffe в облаке (Cloudflare Workers) — для Bruno на парах 10–13.
// Тот же контракт и тот же код, что в лаборатории (js/labs/store.js), но данные хранятся на сервере:
// у каждого студента своё хранилище (Durable Object) по адресу /<версия>/<ключ студента>/…
// Ключ: v<вариант 1–20>-<имя латиницей>, например https://<host>/1.5/v7-aruzhan/products/3
import QAStore from '../../js/labs/store.js';
import seed from './seed.json';

const VERSIONS = new Set(['1.5', '2.0']);
const STUDENT = /^v(?:[1-9]|1\d|20)-[a-z0-9]{2,24}$/;
const KEYS = ['qc_cart', 'qc_product_overrides', 'qc_orders'];
const MAX_BODY = 10000;
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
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
];

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url);
    const [version, student, ...rest] = url.pathname.split('/').filter(Boolean);
    if (!version) {
      return json(200, {
        service: 'qala coffe training API',
        address: `${url.origin}/1.5/v7-aruzhan/products/3`,
        rule: 'Path: /<version 1.5 or 2.0>/v<your variant 1-20>-<your name in latin letters>/<endpoint>',
        endpoints: ENDPOINTS,
      });
    }
    if (!VERSIONS.has(version)) return fail(404, 'UNKNOWN_VERSION', 'Use /1.5/ or /2.0/ at the start of the path');
    if (!student || !STUDENT.test(student)) {
      return fail(400, 'INVALID_STUDENT', 'After the version write v<variant 1-20>-<name in small latin letters>, e.g. /1.5/v7-aruzhan/products/3');
    }
    if (!rest.length) return json(200, { version, student, endpoints: ENDPOINTS });
    const size = Number(req.headers.get('Content-Length') || 0);
    if (size > MAX_BODY) return fail(413, 'BODY_TOO_LARGE', 'Body must be smaller than 10 KB');
    const stub = env.STUDENT.get(env.STUDENT.idFromName(`${version}/${student}`));
    const inner = new Request(`https://student/${rest.join('/')}${url.search}`, {
      method: req.method,
      headers: { 'X-QA-Version': version, 'X-QA-Student': student, 'Content-Type': 'application/json' },
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : await req.text(),
    });
    return stub.fetch(inner);
  },
};

// Хранилище одного студента: корзина, изменённые цены, заказы.
export class Student {
  constructor(state) { this.storage = state.storage; }
  async fetch(req) {
    const version = req.headers.get('X-QA-Version');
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
    });
    const requestId = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const result = store.handle({ method: req.method, path: url.pathname + url.search, body, requestId });
    if (dirty.size) await this.storage.put(Object.fromEntries([...dirty].map(k => [k, data[k]])));
    return json(result.status, result.status === 204 ? null : result.body, { 'X-Request-Id': requestId });
  }
}
