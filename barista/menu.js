/* Настройки под шестерёнкой: звук, язык, выход, ячейки сохранения, а ниже последние заказы, итог смены и украшения. Загружается при первом открытии. */
import { t, NAMES, pick, isKz } from './text.js?v=6';
import { SHOP } from './world.js?v=6';
import { slotList } from './saves.js?v=6';
import { buildOrder } from './orders.js?v=6';

export function open(app, part) {
  const { shift, money } = app, p = shift.p;
  const { el, done } = app.modal('', { reason: 'menu', cls: 'wide menu' });
  const seg = (name, value, options) => `<div class="seg" role="group">${options.map(([v, s]) => `<button type="button" data-${name}="${v}" aria-pressed="${v === value}">${s}</button>`).join('')}</div>`;
  function draw(focus) {
    const top = el.scrollTop;
    el.innerHTML = `<header><h2>${t('settings')} <small>${t('paused')}</small></h2><button type="button" class="x" aria-label="${t('close')}">×</button></header>
      <div class="quick"><div><b>${t('sound')}</b>${seg('sound', app.sound() ? 'on' : 'off', [['on', t('on')], ['off', t('off')]])}</div><div><b>${t('language')}</b>${seg('lang', isKz() ? 'kz' : 'ru', [['ru', 'Русский'], ['kz', 'Қазақша']])}</div></div>
      <div class="btns first"><button type="button" class="go">${t('resume')}</button><button type="button" class="ok exit" data-exit>${t('toLesson')}</button></div>
      <section id="saves"><h3>${t('saves')}</h3><div></div></section>
      <div class="cols"><section><h3>${t('last10')}</h3>${p.history.length ? `<ul class="history">${p.history.map((h, i) => {
        const o = buildOrder(h.base), state = h.found ? 'hFound' : o.defect ? 'hLook' : h.tries ? 'hFixed' : 'hOk';
        return `<li><canvas width="80" height="80"></canvas><div><b>№ ${o.no} · ${pick(NAMES[o.guest])}</b><small>${t(state)}</small></div><button type="button" data-repeat="${i}" aria-label="${t('repeat')} № ${o.no}">${t('repeatShort')}</button></li>`; }).join('')}</ul>` : `<p class="none">${t('noHistory')}</p>`}</section>
      <div><section><h3>${t('shift')}</h3><dl>${[['served', p.served], ['earned', money(p.earned)], ['perfectN', p.perfect], ['foundN', p.found]].map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
      <section id="shop"><h3>${t('shop')} <small>${money(p.tips)}</small></h3><ul class="shop">${Object.entries(SHOP).map(([k, price]) => `<li><span>${t(k)}</span>${p.owned[k] ? `<small>${t('bought')}</small>` : `<button type="button" data-buy="${k}" aria-label="${t('buy')}. ${t(k)}" ${p.tips < price ? 'disabled' : ''}>${money(price)}</button>`}</li>`).join('')}</ul></section>
      <section><h3>${t('mode')}</h3>${seg('mode', p.calm ? 'calm' : 'rush', [['calm', t('calm')], ['rush', t('rush')]])}<p class="none">${t(p.calm ? 'calmNote' : 'rushNote')}</p></section></div></div>`;
    el.querySelectorAll('.history canvas').forEach((c, i) => app.portrait(c, p.history[i].base.guest));
    el.querySelector('.x').onclick = el.querySelector('.go').onclick = () => done();
    el.querySelector('[data-exit]').onclick = app.exit;
    const on = (sel, fn) => el.querySelectorAll(sel).forEach(b => b.onclick = () => { const again = `[data-${Object.keys(b.dataset)[0]}="${Object.values(b.dataset)[0]}"]`; if (fn(b) !== false) draw(again); });
    on('[data-repeat]', b => { const base = p.history[+b.dataset.repeat].base; done(() => app.startReplay(base)); return false; });
    on('[data-buy]', b => { shift.buy(b.dataset.buy); shift.drain(); app.redraw(); });
    on('[data-mode]', b => { p.calm = b.dataset.mode === 'calm'; app.redraw(); });
    on('[data-sound]', b => app.setSound(b.dataset.sound === 'on'));
    on('[data-lang]', b => { app.setLang(b.dataset.lang); app.redraw(); });
    slotList(el.querySelector('#saves > div'), app, { canSave: true, load: (n, progress) => done(() => app.begin(progress, n)), reset: () => done(() => app.begin()) });
    el.scrollTop = top; if (focus) el.querySelector(focus)?.focus({ preventScroll: true });
  }
  draw(); if (part) el.querySelector('#' + part)?.scrollIntoView({ block: 'start' });
}
