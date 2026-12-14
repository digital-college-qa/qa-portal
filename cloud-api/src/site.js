// /site — «песочница» магазина qala coffe: через API студент меняет у себя на сайте всё, что видно глазами.
// Товары (название, описание, цена, фото, наличие, «хит»), любые слова на страницах и любые картинки,
// корзину и заказы. Магазин в режиме API читает GET /site и пишет сюда корзину и заказы.
// Учебные эндпоинты пар 10–13 (/products, /cart …) и их баги этот модуль не трогает.
const PRODUCT_FIELDS = ['name', 'desc', 'price', 'img', 'inStock', 'hit'];
const MAX_TEXT = 300, MAX_ENTRIES = 200, MAX_URL = 2000;
const HELP = {
  'GET /site': 'everything the shop shows from your API',
  'PATCH /site/products/{id}': `any of ${PRODUCT_FIELDS.join(', ')}; name/desc: "text" or {"ru": "...", "kz": "..."}`,
  'DELETE /site/products/{id}': 'back to the original product',
  'PATCH /site/texts': '{"Меню": "Новое слово"} — replaces this text everywhere in the shop; value null removes the rule',
  'DELETE /site/texts': 'remove all text rules',
  'PATCH /site/images': '{"img/espresso.svg": "https://…/photo.png"} — replaces the picture; value null removes the rule',
  'DELETE /site/images': 'remove all picture rules',
  'PUT /site/cart': 'the whole cart as the shop stores it',
  'PUT /site/orders': 'the whole order list as the shop stores it',
  'POST /site/reset': 'remove all your changes',
};

const bad = (code, message) => ({ status: 400, body: { error: { code, message } } });
const text = v => typeof v === 'string' && v.length <= MAX_TEXT;
const lang = v => (typeof v === 'string' ? (text(v) ? { ru: v, kz: v } : null)
  : v && typeof v === 'object' && !Array.isArray(v) && text(v.ru ?? '') && text(v.kz ?? '') && (v.ru || v.kz)
    ? { ru: v.ru ?? v.kz, kz: v.kz ?? v.ru } : null);
const picture = v => typeof v === 'string' && v.length <= MAX_URL && (/^https:\/\/\S+$/.test(v) || /^img\/[\w./-]+$/.test(v) || /^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[\w+/=]+$/.test(v));

function rules(current, body, check, what) {
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length) return [null, bad('INVALID_BODY', `Send an object: {"old ${what}": "new ${what}"}`)];
  const next = { ...current };
  for (const [from, to] of Object.entries(body)) {
    if (!from.trim() || from.length > MAX_TEXT) return [null, bad('INVALID_KEY', `The ${what} to replace must be 1–${MAX_TEXT} characters`)];
    if (to === null) { delete next[from]; continue; }
    if (!check(to)) return [null, bad('INVALID_VALUE', what === 'text' ? `New text: up to ${MAX_TEXT} characters` : 'New picture: https:// address, img/… or data:image/…;base64')];
    next[from] = to;
  }
  if (Object.keys(next).length > MAX_ENTRIES) return [null, bad('TOO_MANY_RULES', `Up to ${MAX_ENTRIES} rules`)];
  return [next, null];
}

export function handleSite({ method, parts, json, read, write }) {
  const [, section, id] = parts; // parts[0] === 'site'
  const state = () => ({
    products: read('qc_product_overrides', {}), texts: read('qc_texts', {}), images: read('qc_images', {}),
    cart: read('qc_cart', []), orders: read('qc_orders', []),
  });
  if (!section) return method === 'GET' ? { status: 200, body: { ...state(), endpoints: HELP } } : { status: 405, body: { error: { code: 'METHOD_NOT_ALLOWED', message: 'Use GET /site' } } };
  if (json === null) return bad('INVALID_JSON', 'Body must be JSON');

  if (section === 'products') {
    const pid = Number(id);
    if (!Number.isInteger(pid) || pid < 1 || pid > 1000) return { status: 404, body: { error: { code: 'PRODUCT_NOT_FOUND', message: 'Product id: a whole number' } } };
    const all = read('qc_product_overrides', {});
    if (method === 'GET') return { status: 200, body: { id: pid, changes: all[pid] || {} } };
    if (method === 'DELETE') { delete all[pid]; write('qc_product_overrides', all); return { status: 204 }; }
    if (method !== 'PATCH') return { status: 405, body: { error: { code: 'METHOD_NOT_ALLOWED', message: 'Use GET, PATCH or DELETE' } } };
    const keys = Object.keys(json || {});
    if (!keys.length || keys.some(k => !PRODUCT_FIELDS.includes(k))) return bad('INVALID_FIELD', `Editable fields: ${PRODUCT_FIELDS.join(', ')}`);
    const change = {};
    for (const k of keys) {
      const v = json[k];
      if (k === 'name' || k === 'desc') { const x = lang(v); if (!x) return bad('INVALID_TEXT', `${k}: "text" or {"ru": "...", "kz": "..."}, up to ${MAX_TEXT} characters`); change[k] = x; }
      if (k === 'price') { if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e9) return bad('INVALID_PRICE', 'price: a number'); change.price = v; }
      if (k === 'img') { if (!picture(v)) return bad('INVALID_IMAGE', 'img: https:// address, img/… or data:image/…;base64'); change.img = v; }
      if (k === 'inStock' || k === 'hit') { if (typeof v !== 'boolean') return bad('INVALID_FLAG', `${k}: true or false`); change[k] = v; }
    }
    all[pid] = { ...all[pid], ...change };
    write('qc_product_overrides', all);
    return { status: 200, body: { id: pid, changes: all[pid] } };
  }

  if (section === 'texts' || section === 'images') {
    const key = section === 'texts' ? 'qc_texts' : 'qc_images';
    if (method === 'GET') return { status: 200, body: read(key, {}) };
    if (method === 'DELETE') { write(key, {}); return { status: 204 }; }
    if (method !== 'PATCH' && method !== 'PUT') return { status: 405, body: { error: { code: 'METHOD_NOT_ALLOWED', message: 'Use GET, PATCH or DELETE' } } };
    const [next, err] = rules(method === 'PUT' ? {} : read(key, {}), json, section === 'texts' ? text : picture, section === 'texts' ? 'text' : 'picture');
    if (err) return err;
    write(key, next);
    return { status: 200, body: next };
  }

  if (section === 'cart' || section === 'orders') {
    const key = section === 'cart' ? 'qc_cart' : 'qc_orders';
    if (method === 'GET') return { status: 200, body: read(key, []) };
    if (method === 'DELETE') { write(key, []); return { status: 204 }; }
    if (method !== 'PUT') return { status: 405, body: { error: { code: 'METHOD_NOT_ALLOWED', message: 'Use GET, PUT or DELETE' } } };
    if (!Array.isArray(json) || json.length > 200) return bad('INVALID_LIST', 'Send a list (array), up to 200 items');
    write(key, json);
    return { status: 200, body: json };
  }

  if (section === 'reset' && method === 'POST') {
    for (const k of ['qc_product_overrides', 'qc_texts', 'qc_images']) write(k, {});
    for (const k of ['qc_cart', 'qc_orders']) write(k, []);
    return { status: 200, body: state() };
  }
  return { status: 404, body: { error: { code: 'NOT_FOUND', message: 'See GET /site for the list of endpoints' } } };
}
