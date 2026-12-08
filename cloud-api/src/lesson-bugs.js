// Пара 10: у каждого варианта (v1–v20 в адресе студента) одно нарушение правила API-02 «Требований 1.5».
// Действует только на GET /products… в версии 1.5, чтобы не мешать парам 11–13 (корзина).
// Что и где нарушено — ключ ментора: Материалы ментора/Варианты задач пары 10.md.
const asText = (c, k) => { c[k] = String(c[k]); };
export const PAIR10 = {
  1: { card: c => asText(c, 'price') },
  2: { missing: () => [500, { error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error' } }] },
  3: { card: c => asText(c, 'inStock') },
  4: { search: (items, all) => all },
  5: { card: c => { c.id += 1; } },
  6: { contentType: 'text/plain; charset=utf-8' },
  7: { card: c => asText(c, 'calories') },
  8: { missing: () => [200, {}] },
  9: { card: (c, p) => { c.lang = c.lang === 'ru' ? 'kz' : 'ru'; c.name = p.name[c.lang]; c.description = p.desc[c.lang]; } },
  10: { search: () => [] },
  11: { delay: 1700 },
  12: { missing: () => [404, { message: 'Not found' }] },
  13: { card: c => { c.name = ''; } },
  14: { noRequestId: true },
  15: { card: c => { c.category = null; } },
  16: { missing: () => [400, { error: { code: 'INVALID_ID', message: 'id is not valid' } }] },
  17: { card: c => { c.price = -c.price; } },
  18: { search: (items, all) => items.length ? [...items, all.find(p => !items.some(i => i.id === p.id))] : items },
  19: { card: c => { c.description = null; } },
  20: { card: c => { delete c.volumes.L; } },
};
