/* Три ячейки сохранения. Хранится только прогресс: заказы, чаевые, украшения и история.
   Гостей, стаканы и оборудование не сохраняем: после загрузки кофейня всегда собирается заново. */
import { newProgress, SHOP } from './world.js?v=6';
import { buildOrder } from './orders.js?v=6';
import { t } from './text.js?v=6';

export const SLOTS = [1, 2, 3];
const OLD = 'qala_barista_v1', key = n => `${OLD}_slot${n}`;
const count = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;

/* Берём из сохранения только знакомые поля. Испорченная запись не должна ломать игру. */
export function clean(p) {
  const out = newProgress();
  for (const k of ['served', 'tips', 'earned', 'perfect', 'found', 'defects', 'remade']) out[k] = count(p?.[k]);
  for (const k of Object.keys(SHOP)) if (p?.owned?.[k] === true) out.owned[k] = true;
  out.calm = p?.calm !== false;
  out.history = (Array.isArray(p?.history) ? p.history : []).slice(0, 10).filter(h => { try { return buildOrder(h.base).no > 0; } catch { return false; } })
    .map(h => ({ base: h.base, found: !!h.found, tries: count(h.tries), tip: count(h.tip) }));
  return out;
}
export function read(n) {
  try { const s = JSON.parse(localStorage.getItem(key(n))); return s?.progress ? { at: count(s.at), progress: clean(s.progress) } : null; } catch { return null; }
}
export function write(n, progress, at = Date.now()) {
  try { localStorage.setItem(key(n), JSON.stringify({ at, progress })); return true; } catch { return false; }
}
export function remove(n) { try { localStorage.removeItem(key(n)); } catch { /* хранилище закрыто */ } }
export const any = () => SLOTS.some(read);
export const mark = p => JSON.stringify([p.served, p.earned, p.tips, Object.keys(p.owned).sort()]);

/* Прежнее автосохранение один раз переносим в первую ячейку: прогресс остаётся, застрявшая смена — нет. */
export function migrate() {
  try {
    const old = JSON.parse(localStorage.getItem(OLD));
    if (old?.progress?.served > 0 && !any() && !write(1, clean(old.progress))) return;
    localStorage.removeItem(OLD);
  } catch { try { localStorage.removeItem(OLD); } catch { /* хранилище закрыто */ } }
}

/* Список ячеек: на стартовом экране (загрузить, удалить) и в настройках (ещё сохранить и начать заново). */
export function slotList(box, app, { canSave = false, load, reset, changed } = {}) {
  let ask = null, note = '';
  const date = at => { const d = new Date(at), z = v => String(v).padStart(2, '0'); return `${z(d.getDate())}.${z(d.getMonth() + 1)} ${z(d.getHours())}:${z(d.getMinutes())}`; };
  const act = {
    save(n) { note = write(n, app.shift.p) ? t('saveDone') : t('saveFail'); note = note.replace('{n}', n); if (read(n)) app.saved(n); },
    load(n) { const s = read(n); if (s) load(n, s.progress); return true; },
    del(n) { remove(n); app.forget(n); changed?.(); },
    reset() { reset(); return true; },
  };
  const needsAsk = (what, n) => what === 'del' || what === 'reset' || (what === 'save' && !!read(n)) || (what === 'load' && app.dirty());
  function run(what, n) { ask = null; note = ''; if (!act[what](n)) draw(`[data-slot="${n}"] button:not(:disabled)`); }
  function draw(focus) {
    const question = (what, n) => ask?.what === what && ask.n === n ? `<div class="ask-row" role="alert"><p>${t({ save: 'askSave', load: 'askLoad', del: 'askDel', reset: 'askReset' }[what]).replace('{n}', n)}</p><button type="button" data-yes>${t('yes')}</button><button type="button" data-no>${t('no')}</button></div>` : '';
    const button = (what, n, label, off) => `<button type="button" data-do="${what}" data-n="${n}" aria-label="${label}. ${t('slot')} ${n}" ${off ? 'disabled' : ''}>${label}</button>`;
    box.innerHTML = `<ul class="slots">${SLOTS.map(n => {
      const s = read(n), q = ['save', 'load', 'del'].map(w => question(w, n)).join('');
      return `<li data-slot="${n}"><div><b>${t('slot')} ${n}</b><small>${s ? `${t('served')}: ${s.progress.served} · ${app.money(s.progress.tips)} · ${date(s.at)}` : t('slotEmpty')}</small></div>${q || `<span>${canSave ? button('save', n, t('save'), !app.shift.p.served) : ''}${s ? button('load', n, t('load')) + button('del', n, t('remove')) : ''}</span>`}</li>`; }).join('')}</ul>
      <p class="none" role="status">${note || (canSave ? t('saveNote') : '')}</p>${reset ? question('reset', 0) || `<button type="button" class="again" data-do="reset" data-n="0">${t('reset')}</button>` : ''}`;
    box.querySelectorAll('[data-do]').forEach(b => b.onclick = () => {
      const what = b.dataset.do, n = +b.dataset.n; note = '';
      if (needsAsk(what, n)) { ask = { what, n }; draw('[data-no]'); } else run(what, n);
    });
    const yes = box.querySelector('[data-yes]'); if (yes) { const { what, n } = ask; yes.onclick = () => run(what, n); box.querySelector('[data-no]').onclick = () => { ask = null; draw(`[data-do="${what}"][data-n="${n}"]`); }; }
    if (focus) box.querySelector(focus)?.focus({ preventScroll: true });
  }
  draw();
}
