/* Экран игры: холст, касания, талоны и сверка. Правила живут в world.js, меню и звук догружаются отдельно. */
import { Shift, WORLD_W, STATION_W, CUP_SPOTS } from './world.js?v=6';
import { level, comparePick, SHOT, FULL, RECIPE } from './orders.js?v=6';
import * as A from './art.js?v=6';
import { guestArt, portrait, heightOf } from './guests.js?v=6';
import * as saves from './saves.js?v=6';
import { t, setLang, isKz, speech, valueText, danaFound, playerMistake, recipe, NAMES, pick } from './text.js?v=6';

const $ = s => document.querySelector(s), KEY = 'qala_barista_v1';
const params = new URLSearchParams(location.search);
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const lang = params.get('lang') || (read('qc_lang') === '"kz"' ? 'kz' : 'ru');
setLang(lang);

const canvas = $('#scene'), ctx = canvas.getContext('2d', { alpha: false });
const top = $('#top'), dock = $('#dock'), stageEl = $('#stage'), float = $('#float'), live = $('#live');
saves.migrate();
// После обновления страницы игра всегда начинается заново. Прогресс возвращает только загрузка ячейки.
const freshShift = progress => new Shift({ seed: Number(params.get('seed')) || Date.now(), progress });
let shift = freshShift(), slot = 0, savedMark = saves.mark(shift.p);

let sound = null, soundOn = read(KEY + '_sound') !== 'off';
let W = 0, H = 0, dpr = 1, scale = 1, y0 = 0, stage = { left: 0, width: 0, top: 0, bottom: 0 };
const cam = { x: 400, to: 400 };
let held = null, drag = null, press = null, clock = 0, last = 0, raf = 0, idle = 0;
let pourProgress = 0;
let pops = [], timers = [], toastTimer = 0, compared = shift.p.served > 1, receiptOpen = false;
const stops = new Set();
const running = () => !stops.size && !document.hidden;

/* ---------- размеры и кеш неподвижных слоёв ---------- */
const chunks = new Map();
let cache = { scale: 0, dpr: 0, up: 0, down: 0 };
/* Память старых слоёв отдаём сразу, не дожидаясь сборщика мусора: на телефоне это десятки мегабайт. */
function dropChunks() { chunks.forEach(cv => { cv.width = cv.height = 0; }); chunks.clear(); }
function resize() {
  W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
  const cw = Math.round(W * dpr), ch = Math.round(H * dpr); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const r = stageEl.getBoundingClientRect(); stage = { left: r.left, width: r.width, top: r.top, bottom: r.bottom };
  const height = r.height, s = Math.max(0.2, Math.min(height / 650, r.width / STATION_W));
  const spare = height - 650 * s;
  document.documentElement.style.setProperty('--dock', H - r.bottom + 'px');
  // Держим кнопку отмены выше стойки. Иначе на телефоне она может появиться прямо
  // под пальцем и получить тот же click, которым игрок только что взял поднос.
  document.documentElement.style.setProperty('--stage-top', r.top + 'px');
  scale = s; y0 = r.bottom - 168 * s - Math.min(90, spare * 0.3);
  const up = y0 / scale, down = (H - y0) / scale + 4;
  if (cache.scale !== scale || cache.dpr !== dpr || up > cache.up || down > cache.down) { cache = { scale, dpr, up, down }; dropChunks(); }
  clampCam(); wake();
}
const viewW = () => stage.width / scale;
function clampCam() { const half = viewW() / 2, a = Math.min(half, WORLD_W / 2); cam.to = Math.max(a, Math.min(WORLD_W - a, cam.to)); cam.x = Math.max(a, Math.min(WORLD_W - a, cam.x)); }
const sx = x => stage.left + stage.width / 2 + (x - cam.x) * scale, sy = y => y0 + y * scale;
const wx = x => (x - stage.left - stage.width / 2) / scale + cam.x, wy = y => (y - y0) / scale;
const visible = (x, pad = 30) => sx(x) > stage.left + pad && sx(x) < stage.left + stage.width - pad;
function chunk(i, layer) {
  const key = i + layer; let cv = chunks.get(key);
  if (!cv) {
    const from = layer === 'wall' ? -cache.up : -480, to = layer === 'wall' ? 10 : cache.down, k = scale * dpr;
    cv = document.createElement('canvas'); cv.width = Math.ceil(STATION_W * k) + 1; cv.height = Math.ceil((to - from) * k);
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -i * STATION_W * k, -from * k);
    if (layer === 'wall') A.wall(c, i, from, shift.p.owned); else { A.counter(c, i, to, shift.p.owned); if (i === 1) ['S', 'M', 'L'].forEach(s => A.stack(c, A.STACK[s], 34, s, shift.p.owned.cups)); }
    cv.from = from; chunks.set(key, cv);
  }
  return cv;
}
function drawLayer(layer) {
  const k = scale * dpr;
  for (let i = 0; i < 4; i++) {
    const x = sx(i * STATION_W); if (x > stage.left + stage.width || x + STATION_W * scale < 0) continue;
    const cv = chunk(i, layer); ctx.drawImage(cv, Math.round(x * dpr), Math.round((y0 + cv.from * scale) * dpr));
  }
  if (W * dpr > WORLD_W * k) { ctx.fillStyle = '#7d4726'; ctx.fillRect(0, 0, Math.max(0, sx(0) * dpr), canvas.height); ctx.fillRect(sx(WORLD_W) * dpr, 0, canvas.width, canvas.height); }
}

/* ---------- где что лежит ---------- */
const at = (id, x, y, w, h, more) => ({ id, x: x - w / 2, y: y - h, w, h, cx: x, cy: y - h / 2, ...more });
const cupBox = c => { const [x, y] = A.SPOT[c.at], { h, w } = A.CUP[c.size]; return at('cup:' + c.id, x, y + 6, w * 2 + 16, h + 14, { held: { k: 'cup', id: c.id } }); };
function trayCups() { const cups = shift.tray(), n = cups.length, step = Math.min(98, 330 / Math.max(1, n)); return cups.map((c, i) => ({ c, x: A.TRAY[0] + (i - (n - 1) / 2) * step, y: A.TRAY[1] - 4 })); }
function pourPose() {
  const p = shift.w.pitcher, cup = p.at.startsWith('cup:') && shift.cup(+p.at.slice(4));
  return cup && A.SPOT[cup.at] ? A.pourPose(cup, p.amt, pourProgress, p.back) : null;
}
function pitcherPos(pose = pourPose()) {
  const p = shift.w.pitcher;
  if (p.at === 'steam') return A.STEAM; if (p.at === 'syrup') return A.SPOT.syrup;
  if (pose) return [pose.x, pose.y];
  return A.REST;
}
const pfPos = i => { const p = shift.w.pf[i]; return p.at === 'stand' ? [1512, i ? -10 : 20] : [A.GROUP_X[+p.at[5]], -164]; };

function items() {
  const w = shift.w, list = [];
  shift.w.guests.forEach(g => { if (g.state !== 'leave') list.push(at('guest:' + g.id, g.x, 10, 170, heightOf(g.key), { guest: g })); });
  ['regular', 'oat', 'cream'].forEach(k => list.push(at('carton:' + k, A.CARTON[k], 34, 84, 146, { held: { k: 'carton', type: k } })));
  ['S', 'M', 'L'].forEach(s => list.push(at('stack:' + s, A.STACK[s], 48, 98, 150, { held: { k: 'new', size: s } })));
  for (let i = 0; i < shift.groupCount; i++) { const [x, y] = pfPos(i); list.push(at('pf:' + i, x + 32, y + 24, 140, 42, { held: { k: 'pf', i } })); }
  if (shift.order()) { if (shift.tray().length) list.push(at('tray', A.TRAY[0], 172, 410, 78, { held: { k: 'tray' } })); }
  trayCups().forEach(({ c, x, y }) => list.push(at('cup:' + c.id, x, y, A.CUP[c.size].w * 2 + 8, A.CUP[c.size].h, { held: { k: 'cup', id: c.id } })));
  w.cups.filter(c => c.at !== 'tray').forEach(c => list.push(cupBox(c)));
  const [px, py] = pitcherPos(); if (!w.pitcher.at.startsWith('cup:')) list.push(at('pitcher', px - 10, py + 6, 162, 130, { held: { k: 'pitcher' } }));
  for (let i = 0; i < shift.groupCount; i++) list.push(at('dial:' + i, A.GROUP_X[i], -236, 100, 116, { tap: () => shift.toggleGroup(i) }));
  list.push(at('dial:w', A.WATER_X, -236, 100, 116, { tap: () => shift.toggleWater() }));
  w.groups.forEach((g, i) => { if (g.on) list.push(at('run:' + i, A.GROUP_X[i], 60, 108, 300, { tap: () => shift.toggleGroup(i) })); });
  if (w.water.on) list.push(at('run:w', A.WATER_X, 60, 108, 300, { tap: () => shift.toggleWater() }));
  list.push(at('pump', 2342, 26, 110, 256, { tap: () => shift.pumpSyrup() }));
  list.push(at('steam', 1972, -184, 124, 118, { hold: on => shift.holdSteam(on) }));
  if (w.pitcher.at.startsWith('cup:') && !w.pitcher.back) list.push(at('pour', px + 36, py + 158, 268, 328, { hold: on => shift.holdPour(on) }));
  const offer = w.orders.find(o => o.state === 'offered'); if (offer) list.push(at('ticket', A.TICKET[0], 40, 210, 230, { tap: () => take(offer.id) }));
  return list;
}
function targets() {
  if (!held) return [];
  const list = CUP_SPOTS.map(s => at(s, A.SPOT[s][0], A.SPOT[s][1] + 10, 112, s.startsWith('spout') || s === 'water' ? 190 : 150));
  list.push(at('group0', A.GROUP_X[0], -110, 116, 120), at('group1', A.GROUP_X[1], -110, 116, 120), at('stand', 1540, 40, 130, 90));
  const [px, py] = pitcherPos(); list.push(at('steam', A.STEAM[0], A.STEAM[1] + 6, 140, 170), at('rest', A.REST[0], A.REST[1] + 6, 150, 130), at('pitcher', px, py + 6, 150, 140));
  shift.w.cups.forEach(c => { if (A.SPOT[c.at]) list.push({ ...cupBox(c), held: null }); });
  list.push(at('tray', A.TRAY[0], 176, 420, 210), ...A.BIN.map(x => at('bin', x, 146, 96, 100)));
  shift.w.guests.forEach(g => { if (g.state === 'pickup') list.push(at('guest:' + g.id, g.x, 10, 200, heightOf(g.key))); });
  return list.filter(x => shift.canDrop(held, x.id));
}
const inside = (r, x, y, pad = 0) => x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
function hit(list, x, y, pad = 0) {
  const all = list.filter(r => inside(r, x, y, pad));
  return pad ? all.sort((a, b) => Math.hypot(a.cx - x, a.cy - y) - Math.hypot(b.cx - x, b.cy - y))[0] : all.at(-1);
}

/* ---------- касания: перетащить или коснуться предмета и места ---------- */
const same = (a, b) => a && b && JSON.stringify(a) === JSON.stringify(b);
function setHeld(value) { held = value; if (held?.k === 'cup') { const c = shift.cup(held.id); if (c) shift.activate(c.order); } hud(); }
function place(target) {
  const item = held; if (!shift.drop(item, target.id)) return false;
  held = null; idle = 0; hud(); return true;
}
canvas.addEventListener('pointerdown', e => {
  if (press || !running() || e.button > 0) return;
  sound?.unlock(); try { canvas.setPointerCapture(e.pointerId); } catch { /* палец уже отпущен */ }
  idle = 0; const x = wx(e.clientX), y = wy(e.clientY);
  press = { id: e.pointerId, x: e.clientX, y: e.clientY, cam: cam.x, moved: false };
  if (held) { const target = hit(targets(), x, y) || hit(targets(), x, y, 26); if (target) { press.done = true; place(target); return; } }
  const spot = hit(items(), x, y);
  if (shift.w.pitcher.at.startsWith('cup:') && spot?.id !== 'pour') { shift.w.pitcher.at = 'rest'; shift.w.pitcher.back = 0; }
  if (spot?.hold) { press.hold = spot.hold; spot.hold(true); return; }
  if (spot?.tap) { press.done = true; held = null; spot.tap(); hud(); return; }
  if (spot?.held) {
    if ((spot.held.k === 'new') && !shift.order()) { press.done = true; toast(t('n_noOrder')); return; }
    if (spot.held.k === 'pf' && !shift.w.pf[spot.held.i].fresh && shift.w.pf[spot.held.i].at === 'stand') { press.done = true; return; }
    press.item = spot.held; press.off = [spot.cx - x, spot.y + spot.h - y];
  } else if (spot?.guest) press.guest = spot.guest;
});
canvas.addEventListener('pointermove', e => {
  if (!press || press.id !== e.pointerId) return;
  const dx = e.clientX - press.x, dy = e.clientY - press.y;
  if (!press.moved && Math.hypot(dx, dy) > 9) { press.moved = true; if (press.item && !press.done) { setHeld(press.item); drag = { x: e.clientX, y: e.clientY, off: press.off }; sound?.play('pick'); } }
  if (drag) { drag.x = e.clientX; drag.y = e.clientY; }
  else if (press.moved && !press.item && !press.hold && !press.done) { cam.to = cam.x = press.cam - dx / scale; clampCam(); }
});
function release(e, cancel) {
  if (!press || press.id !== e.pointerId) return;
  const p = press; press = null;
  if (p.hold) { p.hold(false); return; }
  if (drag) {
    const x = wx(drag.x), y = wy(drag.y), list = targets(), target = !cancel && (hit(list, x, y) || hit(list, x + drag.off[0], y + drag.off[1] - 40, 34));
    drag = null; if (!target || !place(target)) setHeld(null); return;
  }
  if (p.moved || p.done || cancel) return;
  if (p.item) { if (same(held, p.item)) setHeld(null); else { setHeld(p.item); sound?.play('pick'); } }
  else if (p.guest) {
    const g = p.guest, o = shift.order(g.order); if (g.state === 'pickup') { shift.activate(o.id); shift.say(g, { key: 'hello', order: o }, 5); if (o.story) openCompare('basket'); hud(); }
  } else if (held) toast(t('n_put'));
}
canvas.addEventListener('pointerup', e => release(e)); canvas.addEventListener('pointercancel', e => release(e, true));
canvas.addEventListener('contextmenu', e => e.preventDefault());
/* Свайп по тачпаду двигает стойку. Браузеру боковой жест не отдаём: он принял бы его за «Назад» и закрыл игру. */
addEventListener('wheel', e => {
  const side = Math.abs(e.deltaX) > Math.abs(e.deltaY), scene = e.target === canvas;
  if ((side || scene) && e.cancelable) e.preventDefault();
  if (!scene || !running() || e.ctrlKey) return;
  const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? stage.width : 1;
  cam.to += (side ? e.deltaX : e.deltaY) * unit * 1.2 / scale; clampCam(); idle = 0;
}, { passive: false });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (modalClose) modalClose(); else if (running()) openMenu(); }
  if (running() && /^[1-4]$/.test(e.key)) go(+e.key - 1);
});

function take(id) { shift.accept(id); hud(); go(1); }
function go(i) { cam.to = i * STATION_W + 400; clampCam(); idle = 0; }
function goOrder(id) {
  shift.activate(id); const o = shift.order(); if (!o) return;
  const cups = shift.w.cups.filter(c => c.order === id), work = cups.find(c => c.at !== 'tray');
  go(work ? (['m0', 'm1', 'syrup'].includes(work.at) ? 2 : 1) : cups.length ? 3 : 1); hud();
}

/* ---------- кадр ---------- */
function wake() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(now) {
  raf = 0; const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (running()) safely(() => step(dt));
  cam.x += (cam.to - cam.x) * Math.min(1, dt * 7); if (Math.abs(cam.to - cam.x) < 0.5) cam.x = cam.to;
  safely(render);
  if (!document.hidden && (running() || cam.x !== cam.to)) raf = requestAnimationFrame(frame);
}
/* Сбой в одном событии не должен останавливать всю смену. */
function safely(fn) { try { fn(); } catch (e) { console.error(e); } }
function step(dt) {
  clock += dt; idle += dt; shift.tick(dt); shift.drain().forEach(e => safely(() => onEvent(e)));
  pourProgress = shift.w.pour ? Math.min(1, pourProgress + dt * 6) : Math.max(0, pourProgress - dt * 5);
  if (drag) { const edge = 46, l = drag.x - stage.left, r = stage.left + stage.width - drag.x, v = l < edge ? -(edge - l) : r < edge ? edge - r : 0; if (v) { cam.to = cam.x + v * dt * 26 / scale * 0.9; cam.x = cam.to; clampCam(); } }
  pops = pops.filter(p => (p.t += dt) < 1.3);
  for (const x of [...timers]) if ((x.t -= dt) <= 0) { timers.splice(timers.indexOf(x), 1); safely(x.fn); }
  if (toastTimer > 0 && (toastTimer -= dt) <= 0) float.querySelector('.toast')?.remove();
  pulse(); sound?.flows(shift);
}
const later = (time, fn) => timers.push({ t: time, fn });

function render() {
  const w = shift.w, k = scale * dpr, time = clock;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#7d4726'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawLayer('wall');
  const world = () => ctx.setTransform(k, 0, 0, k, (stage.left + stage.width / 2 - cam.x * scale) * dpr, y0 * dpr);
  world(); ctx.lineCap = ctx.lineJoin = 'round';
  A.bus(ctx, w.bus, time, w.bus.rider ? c => guestArt(c, { key: w.bus.rider, x: 0, mood: 'happy', seed: 1 }, time) : null);
  A.WINDOWS.forEach(x => { if (sx(x.x) < W && sx(x.x + x.w) > 0) A.windowFrame(ctx, x); });
  const accepted = shift.accepted(); if (visible(2486, -80)) A.boardArt(ctx, accepted.map(o => ({ id: o.id, no: o.screens.board.no })), w.active);
  // Гость у кассы ближе всех к стойке, его телефон не должен скрываться за соседом.
  for (let i = w.guests.length - 1; i >= 0; i--) {
    const g = w.guests[i]; if (visible(g.x, -140)) guestArt(ctx, g, time, shift.order(g.order)?.no);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); drawLayer('counter'); world();
  const see = (a, b) => sx(b) > 0 && sx(a) < W;
  if (see(0, 800)) { const o = w.orders.find(x => x.state === 'offered'); if (o) A.ticketArt(ctx, ...A.TICKET, o.print, o.no); }
  if (see(800, 1640)) coffeeScene(time);
  if (see(1600, 2420)) milkScene(time);
  if (see(2400, 3200)) {
    const o = shift.order(); if (!(drag && held?.k === 'tray')) { A.tray(ctx, ...A.TRAY, o?.no, false); trayCups().forEach(({ c, x, y }) => { if (!isDragged(c)) cup(c, x, y); }); }
    if (held?.k === 'tray' && !drag) glow(A.TRAY[0], A.TRAY[1] + 14, 212, 34);
  }
  drawTargets(time); drawLabelPrinter(time); if (drag) drawHeld(time);
  drawHint(time); drawSpeech(); drawPops();
}
const isDragged = c => drag && held?.k === 'cup' && held.id === c.id;
function cup(c, x, y, o = {}) {
  const chosen = held?.k === 'cup' && held.id === c.id && !drag, order = shift.order(c.order), label = c.label !== null ? order?.screens.labels[c.label] : { no: order?.no };
  if (chosen) { glow(x, y - A.CUP[c.size].h / 2, 66, A.CUP[c.size].h / 2 + 16); y -= 8 + Math.sin(clock * 6) * 3; }
  A.cupArt(ctx, x, y, c, { label, skin: shift.p.owned.cups, ...o });
}
function glow(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = 'rgba(255,214,90,.42)'; ctx.fill(); }
function coffeeScene(time) {
  const w = shift.w;
  for (let i = 0; i < shift.groupCount; i++) {
    const c = shift.cupAt('spout' + i); A.dial(ctx, A.GROUP_X[i], -292, c ? level(c) : 0, SHOT, w.groups[i].on, time, '#ff9b5c');
  }
  const wc = shift.cupAt('water'); A.dial(ctx, A.WATER_X, -292, wc ? level(wc) : 0, FULL, w.water.on, time, '#7fd4ff');
  w.pf.forEach((p, i) => {
    if (i >= shift.groupCount || (drag && held?.k === 'pf' && held.i === i)) return;
    const [x, y] = pfPos(i);
    if (held?.k === 'pf' && held.i === i) glow(x + 30, y, 86, 30);
    if (p.at === 'stand' && !p.fresh) A.grind(ctx, x, y, time);
    A.portafilter(ctx, x, y, p.at === 'stand' ? 0.8 : 1, p.fresh);
  });
  ['spout0', 'spout1', 'water', 'c0', 'c1'].forEach(s => {
    const c = shift.cupAt(s); if (!c || isDragged(c)) return; const [x, y] = A.SPOT[s], group = s.startsWith('spout') ? w.groups[+s[5]] : null, on = group?.on || (s === 'water' && w.water.on), all = level(c);
    const mark = group ? (c.water || c.milk ? null : SHOT) : s === 'water' ? FULL : null;
    if (on) {
      const y1 = A.surface(c, y, all) + 2;
      if (group) { [-9, 9].forEach(d => A.stream(ctx, x + d, -146, y1, A.cupColor({ ...c, water: 0, milk: 0 }), 6, time + d)); } else { ctx.globalAlpha = 0.75; A.stream(ctx, x, -148, y1, '#8fd3f2', 11, time); ctx.globalAlpha = 1; }
    }
    cup(c, x, y, { mark, near: mark && Math.abs(all - mark) < 0.07, wave: on ? time : 0 });
    if (all > 0.2 && !on) A.steamPuffs(ctx, x, y - A.CUP[c.size].h - 6, time + x, 0.62, 2);
  });
}
function milkScene(time) {
  const w = shift.w, p = w.pitcher;
  const pose = pourPose(), [px, py] = pitcherPos(pose), picked = held?.k === 'pitcher';
  const seated = p.at === 'steam' && !picked, pumpStroke = Math.sin(Math.min(1, w.pump / 0.45) * Math.PI);
  const syrup = end => A.stream(ctx, A.SPOT.syrup[0] - 10, -188 + pumpStroke * 16, end, '#e0a030', 6, time);
  ['regular', 'oat', 'cream'].forEach(k => {
    const mine = held?.k === 'carton' && held.type === k; if (mine && drag) return;
    if (mine) glow(A.CARTON[k], -44, 58, 90);
    A.carton(ctx, A.CARTON[k], 28 - (mine ? 8 : 0), k);
  });
  A.syrupPump(ctx, pumpStroke); A.steamButton(ctx, w.steam, p.foam, time);
  A.steamWand(ctx, seated);
  ['m0', 'm1', 'syrup'].forEach(s => {
    const c = shift.cupAt(s); if (!c || isDragged(c)) return;
    const [x, y] = A.SPOT[s], mine = p.at === 'cup:' + c.id, all = level(c);
    const pouring = mine && w.pour && p.amt > 0, pumping = s === 'syrup' && w.pump > 0.08;
    const end = A.surface(c, y, all);
    if (pouring) {
      const width = (11 + p.foam * 3) * (0.25 + 0.75 * pourProgress) * Math.min(1, p.amt / 0.08);
      A.stream(ctx, pose.spoutX, pose.spoutY, end, A.milkColor(p), width, time, x);
    }
    if (pumping) syrup(end);
    cup(c, x, y, { mark: mine ? FULL : null, near: mine && Math.abs(all - FULL) < 0.07, wave: pouring || pumping ? time : 0 });
    if (all > 0.2 && !mine) A.steamPuffs(ctx, x, y - A.CUP[c.size].h - 6, time + x, 0.62, 2);
  });
  if (drag && picked) return;
  if (picked) glow(px, py - 56, 92, 76);
  if (p.at === 'syrup' && w.pump > 0.08) syrup(py - 107);
  A.pitcher(ctx, px, py - (picked ? 8 : 0), { ...p, time, seated, on: w.steam, lifted: picked, pouring: w.pour }, pose?.tilt);
  if (w.steam) A.steamPuffs(ctx, px, py - 116, time * 2.2, 1.25, 5);
}
function drawTargets(time) {
  if (!held) return; const mouse = drag ? hit(targets(), wx(drag.x), wy(drag.y)) : null, a = 0.5 + 0.25 * Math.sin(time * 5);
  targets().forEach(r => {
    if (r.id.startsWith('guest:')) { ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(r.cx, 4, 92, 16, 0, 0, 7); ctx.fillStyle = '#ffd257'; ctx.fill(); ctx.globalAlpha = 1; return; }
    const on = mouse?.id === r.id; ctx.globalAlpha = on ? 1 : a; A.rr(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 18); ctx.fillStyle = on ? 'rgba(255,214,90,.4)' : 'rgba(255,214,90,.14)'; ctx.fill(); ctx.setLineDash([12, 9]); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd257'; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  });
}
function drawLabelPrinter() {
  const next = shift.nextLabel();
  if (next && visible(A.STACK.M, -120)) A.sticker(ctx, next);
}
function drawHeld(time) {
  const x = wx(drag.x) + (drag.off[0] || 0), y = wy(drag.y) + (drag.off[1] || 0);
  if (held.k === 'cup') { const c = shift.cup(held.id); if (c) cup(c, x, y - 8, { flat: true }); }
  if (held.k === 'new') A.cupArt(ctx, x, y - 8, { size: held.size, coffee: 0, water: 0, milk: 0, foam: 0 }, { flat: true, skin: shift.p.owned.cups });
  if (held.k === 'pf') A.portafilter(ctx, x - 30, y - 20, 1, shift.w.pf[held.i].fresh);
  if (held.k === 'pitcher') A.pitcher(ctx, x + 10, y - 8, { ...shift.w.pitcher, time, lifted: true });
  if (held.k === 'carton') A.carton(ctx, x, y - 6, held.type);
  if (held.k === 'tray') { A.tray(ctx, x, y - 34, shift.order()?.no, true); trayCups().forEach(q => cup(q.c, x + q.x - A.TRAY[0], y - 38, { flat: true })); }
}

/* ---------- реплики, подсказки, всплывающие слова ---------- */
function wrap(s, max) { const out = ['']; s.split(' ').forEach(word => { const next = (out.at(-1) + ' ' + word).trim(); if (ctx.measureText(next).width > max && out.at(-1)) out.push(word); else out[out.length - 1] = next; }); return out; }
function bubble(s, x, y, { bg = '#fffdf6', color = '#4a2a1d', size = 15, max = 210, tail = 1 } = {}) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.font = `650 ${size}px ${A.FONT}`; const right = popLeft || stage.left + stage.width, lines = wrap(s, Math.min(max, right - stage.left - 50)), w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 26, lh = size * 1.32, h = lines.length * lh + 16;
  const bx = Math.max(stage.left + 6, Math.min(right - w - 6, x - w / 2)), by = Math.max(stage.top + 4, y - h - 11);
  A.rr(ctx, bx, by, w, h, 13); ctx.fillStyle = bg; ctx.shadowColor = 'rgba(60,25,10,.35)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 3; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.shadowBlur = ctx.shadowOffsetY = 0;
  if (tail) { const tx = Math.max(bx + 18, Math.min(bx + w - 18, x)); ctx.beginPath(); ctx.moveTo(tx - 9, by + h - 1); ctx.lineTo(tx, by + h + 10); ctx.lineTo(tx + 9, by + h - 1); ctx.fill(); }
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, bx + w / 2, by + 8 + lh * (i + 0.5)));
}
function drawSpeech() { shift.w.guests.forEach(g => { if (g.say && visible(g.x, -20)) bubble(speech(g.say, g.key), sx(g.x), sy(-heightOf(g.key)), { max: Math.min(230, 250 * scale + 70), size: W < 700 ? 14 : 15 }); }); }
function pop(s, x, y, color = '#fff') { pops.push({ s, x, y, t: 0, color }); if (pops.length > 8) pops.shift(); }
function drawPops() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pops.forEach(p => { const a = Math.min(1, (1.3 - p.t) * 3), z = 1 + 0.25 * Math.max(0, 0.15 - p.t) / 0.15; ctx.globalAlpha = a; ctx.font = `800 ${Math.round(23 * z)}px ${A.FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#4a2a1d'; const x = Math.max(stage.left + 60, Math.min(stage.left + stage.width - 60, sx(p.x))), y = Math.max(stage.top + 26, sy(p.y) - p.t * 34); ctx.strokeText(p.s, x, y); ctx.fillStyle = p.color; ctx.fillText(p.s, x, y); }); ctx.globalAlpha = 1;
}

/* Подсказка — одно действие рядом с предметом. Первые два заказа ведём по шагам, потом помогаем только с техникой.
   О неточности на экране подсказка не говорит никогда. */
function hint() {
  const w = shift.w, o = shift.order(), offer = w.orders.find(x => x.state === 'offered');
  if (offer && (!o || idle > 8) && offer.print >= 1) return { x: A.TICKET[0], y: -166, s: 'h_ticket' };
  if (!o || w.replay) return null;
  const guided = o.no < 47 && shift.p.served < 2, on = (spot, s, dy = 0, x) => ({ x: A.SPOT[spot][0], y: A.SPOT[spot][1] - 160 + dy, s, a: x });
  const p = w.pitcher, over = p.at.startsWith('cup:'), dial = i => ({ x: i === 'w' ? A.WATER_X : A.GROUP_X[i], y: -336 });
  if (w.groups[0].on && guided) return { ...dial(0), s: 'h_stop' };
  if (w.water.on && guided) return { ...dial('w'), s: 'h_stop' };
  if (over) return !p.back && (shift.p.served < 4 || idle > 4) ? { x: pitcherPos()[0], y: -304, s: 'h_pour' } : null;
  if (!guided) {
    if (idle < 7 || held) return null;
    const c = shift.cupAt('spout0'); if (c && c.coffee < 0.2 && !w.groups[0].on) return w.pf[0].at === 'group0' ? { ...dial(0), s: 'h_start' } : { x: 1540, y: -4, s: 'h_pf' };
    if (p.at === 'steam' && p.amt && p.foam < 0.1) return { x: 1972, y: -290, s: 'h_steam' };
    return null;
  }
  const drink = o.lines[0].drink, milky = drink !== 'americano', cups = w.cups.filter(c => c.order === o.id), c = cups.find(x => x.at !== 'tray'), ready = shift.tray().length, foam = RECIPE.cappuccino.foam[0];
  const done = c && level(c) > 0.8, brewed = c && c.coffee > 0.2;
  if (o.no === 46 && !compared && !cups.length && !held) return { el: '#btn-compare', s: 'h_compare' };
  if (held) {
    if (held.k === 'new') return on('spout0', 'h_spout');
    if (held.k === 'pf') return { x: A.GROUP_X[0], y: -226, s: 'h_group' };
    if (held.k === 'carton') return { x: A.REST[0], y: A.REST[1] - 140, s: 'h_fill' };
    if (held.k === 'pitcher') return p.foam < foam ? { x: A.STEAM[0], y: -20, s: 'h_steamPlace' } : c && A.SPOT[c.at] ? on(c.at, 'h_pourPlace') : null;
    if (held.k === 'tray') { const g = shift.guest(o.guestId); return { x: g.x, y: -heightOf(g.key), s: 'h_guest', a: o.no }; }
    if (held.k === 'cup' && c) return done ? { x: A.TRAY[0], y: -40, s: 'h_tray' } : !brewed ? on('spout0', 'h_spout') : milky ? on('m0', 'h_mat') : on('water', 'h_water');
    return null;
  }
  if (!c) return ready ? { x: A.TRAY[0], y: -30, s: 'h_takeTray' } : { x: A.STACK.M, y: -248, s: 'h_take', a: 'M' };
  const above = { x: A.SPOT[c.at][0], y: A.SPOT[c.at][1] - A.CUP[c.size].h - 14 };
  if (done) return { ...above, s: 'h_moveCup' };
  if (!brewed) return c.at !== 'spout0' ? { ...above, s: 'h_moveCup' } : w.pf[0].at !== 'group0' ? { x: 1540, y: -4, s: 'h_pf' } : { ...dial(0), s: 'h_start' };
  if (!milky) return c.at === 'water' ? { ...dial('w'), s: 'h_waterOn' } : { ...above, s: 'h_moveCup' };
  if (!['m0', 'm1', 'syrup'].includes(c.at)) return { ...above, s: 'h_moveCup' };
  if (!p.amt) return { x: A.CARTON.regular, y: -116, s: 'h_carton' };
  if (p.foam < foam || w.steam) return p.at === 'steam' ? { x: 1972, y: -292, s: w.steam && p.foam >= foam ? 'h_steamStop' : 'h_steam' } : { x: pitcherPos()[0], y: pitcherPos()[1] - 124, s: 'h_takePitcher' };
  return { x: pitcherPos()[0], y: pitcherPos()[1] - 124, s: 'h_takePitcher' };
}
let shown = null;
function drawHint(time) {
  const h = running() ? hint() : null; let el = h?.el || null;
  if (h && !h.el) { if (visible(h.x, 24)) bubble(t(h.s, h.a), sx(h.x), sy(h.y) + Math.sin(time * 4) * 3, { bg: '#22333b', color: '#ffe9b8', size: W < 700 ? 14 : 15, max: 200 }); else el = `[data-go="${Math.min(3, Math.max(0, Math.floor(h.x / STATION_W)))}"]`; }
  if (el !== shown) { document.querySelectorAll('.nudge').forEach(x => x.classList.remove('nudge')); if (el) $(el)?.classList.add('nudge'); shown = el; }
}

/* ---------- события смены ---------- */
const POINT = spot => { const [x, y] = A.SPOT[spot] || (spot === 'steam' ? A.STEAM : [cam.x, 0]); return [x, y - 176]; };
const COLOR = { perfect: '#ffd257', fine: '#aef2dd', low: '#ffc2a8', high: '#ffc2a8' };
function onEvent(e) {
  sound?.event(e);
  if (e.type === 'rate') pop(t(e.grade), ...POINT(e.spot), COLOR[e.grade]);
  if (e.type === 'spill') pop(t('spill'), ...POINT(e.spot), '#ff9b8a');
  if (e.type === 'boil') pop(t('boil'), 1972, -300, '#ff9b8a');
  if (e.type === 'pump') pop('+' + e.n, A.SPOT.syrup[0], -210, '#ffd257');
  if (e.type === 'empty') toast(t('n_empty'));
  if (e.type === 'need') pop(t('n_' + ({ milk: 'milk', boiled: 'boiled' }[e.what] || e.what)), ...POINT(e.spot), '#fff');
  if (e.type === 'ticket' || e.type === 'accepted' || e.type === 'left' || e.type === 'bin' || e.type === 'cup') hud();
  if (e.type === 'story-intro') later(1.1, () => dana(t('intro47'), t('letsGo'), () => { shift.startStory(); go(0); }));
  if (e.type === 'rejected') onRejected(e);
  if (e.type === 'served') onServed(e);
}
function onRejected({ order: id, verdict: v }) {
  const o = shift.order(id); if (!o) return; hud(); // именно тот заказ, который вернул гость
  say(speech({ key: 'problem', problem: v.problem, order: o }, o.guest));
  if (o.story && v.problem.field === 'missing') { receiptOpen = true; hud(); return; }
  later(2.1, () => {
    if (shift.w.active !== id || shift.order(id) !== o) return;
    if (v.misled) openMisled(o); else note(playerMistake(v.problem, o), o);
  });
}
function onServed(e) {
  const o = e.order; receiptOpen = false; held = null; hud(); float.querySelector('.note')?.remove();
  if (e.tip) pop('+' + e.tip + ' ₸', A.TRAY[0], 40, '#ffd257'); say(speech({ key: 'thanks', found: o.found, order: o, story: o.story, caught: o.story && !o.tries }, o.guest));
  const replay = shift.w.replay, end = () => { if (replay) replayDone(o); };
  if (o.story) later(2.6, () => after47(o, end)); else if (replay) later(2.2, end);
  if (e.unlocked) later(2.4, () => toast(t('newDrink') + ': ' + t('u_' + e.unlocked), 7));
}
const say = s => { live.textContent = s; };
function toast(s, time = 2.6) { float.querySelector('.toast')?.remove(); const p = document.createElement('p'); p.className = 'toast'; p.textContent = s; float.append(p); toastTimer = time; say(s); }
/* Спокойная подсказка после ошибки игрока: игру не останавливает. */
function note(s, o) {
  float.querySelector('.note')?.remove(); const n = document.createElement('div'); n.className = 'note'; n.innerHTML = `<canvas width="112" height="112"></canvas><p></p><button type="button" class="x" aria-label="${t('close')}">×</button>`;
  portrait(n.querySelector('canvas'), 'dana'); n.querySelector('p').textContent = s; n.querySelector('button').onclick = () => n.remove(); float.append(n); say(s);
}

/* ---------- талоны и планшет ---------- */
const money = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' ₸';
const icon = {
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M10.3 2.8h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9-2.6-.5v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8z" transform="translate(1.1 1.1) scale(.91)"/>', receipt: '<path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5L10 21l-2-1.5L6 21zM9 8h6M9 12h6"/>', compare: '<path d="M4 5h6v14H4zM14 5h6v14h-6z"/><path d="M7 9v2M17 9v2M7 14h0M17 14h0"/>',
  st0: '<rect x="3" y="9" width="18" height="12" rx="3" fill="#56c7b7"/><path d="M6 11V3l2 1 2-1 2 1 2-1 2 1 2-1v8Z" fill="#fff9e6"/><path d="M5 11h14M9 7h5M7 17h5"/><circle cx="17" cy="16" r="1.5" fill="#ffd257"/>',
  st1: '<path d="M4 9v11h16V9" fill="#21897f"/><rect x="2" y="3" width="20" height="9" rx="3" fill="#65dcce"/><circle cx="8" cy="7.5" r="2.3" fill="#fff6d8"/><path d="M14 7h4M8 14h8l-1 5H9Z" fill="#fff9ec"/><path d="M3 20h18" stroke="#ffcf77"/>',
  st2: '<path d="M8 8C0 6 1 17 8 17" stroke="#d0e7f0" stroke-width="2.8"/><path d="M7 5q5-2 10 0l5-1-3 5 1 10Q13 22 6 19Z" fill="#cbdfeb"/><path d="M7 5q7 3 15-1M15 11h3m-3 4h3"/><path d="M10 10l-.3 7" stroke="#fff" stroke-width="2.2"/>',
  st3: '<path d="M4 9h7l-1 9H5Z" fill="#f9ae68"/><path d="M13 7h7l-1 11h-5Z" fill="#64c9bd"/><path d="M3 9h9l-1-3H4ZM12 7h9l-1-3h-7Z" fill="#fff9ed"/><path d="M7 13h1m8-2h1" stroke="#fff"/><rect x="1" y="17" width="22" height="4" rx="2" fill="#ffd483"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon[k]}</svg>`;
let hudKey = '', popLeft = 0; // popLeft — край раскрытого чека, реплики держатся левее него
function buildHud() {
  document.documentElement.lang = isKz() ? 'kk' : 'ru'; document.title = t('title'); hudKey = '';
  top.innerHTML = `<button type="button" id="btn-pause" class="key" aria-label="${t('settings')}" title="${t('settings')}">${svg('gear')}</button><div id="tickets"></div><button type="button" id="tips" aria-label="${t('tips')}"><i aria-hidden="true">₸</i><b></b></button>`;
  dock.innerHTML = `<section id="tablet" aria-label="${t('tablet')}"></section><div id="acts"><button type="button" id="btn-receipt" class="key">${svg('receipt')}<span>${t('receipt')}</span></button><button type="button" id="btn-compare" class="key" data-hint="${t('h_compare')}">${svg('compare')}<span>${t('compare')}</span></button></div>
    <nav id="nav">${[0, 1, 2, 3].map(i => `<button type="button" data-go="${i}">${svg('st' + i)}<span>${t('st' + i)}</span><em hidden></em></button>`).join('')}</nav>`;
  $('#btn-pause').onclick = () => openMenu(); $('#tips').onclick = () => openMenu('shop');
  $('#btn-receipt').onclick = () => { receiptOpen = !receiptOpen; hudKey = ''; hud(); }; $('#btn-compare').onclick = () => openCompare();
  dock.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { if (running()) go(+b.dataset.go); });
}
function hud() {
  const w = shift.w, o = shift.order(), list = shift.accepted();
  const key = JSON.stringify([w.active, list.map(x => [x.id, shift.tray(x.id).length, x.found]), shift.p.tips, receiptOpen, held, w.replay, w.orders.some(x => x.state === 'offered'), shift.w.cups.length]);
  if (key === hudKey) return; hudKey = key;
  const tickets = $('#tickets'); tickets.replaceChildren(...list.map(x => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ticket' + (x.id === w.active ? ' on' : ''); b.dataset.id = x.id;
    b.setAttribute('aria-pressed', x.id === w.active); b.innerHTML = `<canvas width="88" height="88"></canvas><span><b>№ ${x.no}</b><small>${pick(NAMES[x.guest])}</small></span><i style="--n:${shift.tray(x.id).length}"></i>${x.found ? '<u aria-hidden="true">✓</u>' : ''}<s hidden></s>`;
    portrait(b.firstChild, x.guest); b.onclick = () => { if (running()) goOrder(x.id); }; return b;
  }));
  if (w.replay) { const b = document.createElement('button'); b.className = 'ticket back'; b.type = 'button'; b.innerHTML = `<span><b>${t('replay')}</b><small>${t('toQueue')}</small></span>`; b.onclick = () => leaveReplay(); tickets.append(b); }
  $('#tips b').textContent = money(shift.p.tips);
  const tab = $('#tablet'); tab.classList.toggle('empty', !o);
  if (!o) tab.innerHTML = `<header><b>${t('tablet')}</b></header><p>${t('noOrder')}</p>`;
  else {
    tab.innerHTML = `<header><b>${t('tablet')}</b><strong>№ ${o.screens.tablet.no}</strong>${o.found ? `<em>${t('markedShort')}</em>` : ''}</header>${o.screens.tablet.lines.map(l => `<div class="row"><button type="button" data-drink="${l.drink}" aria-label="${t('recipe')}. ${t(l.drink)}"></button><p><b>${t(l.drink)}</b><span class="big">${l.size} · × ${l.qty}</span>${extras(l)}</p></div>`).join('')}`;
    tab.querySelectorAll('[data-drink]').forEach((b, i) => { b.append(cupIcon(b.dataset.drink, o.screens.tablet.lines[i].size)); b.onclick = () => openRecipe(b.dataset.drink); });
  }
  $('#btn-receipt').disabled = $('#btn-compare').disabled = !o; $('#btn-receipt').setAttribute('aria-expanded', receiptOpen && !!o);
  float.querySelector('.pop')?.remove(); popLeft = 0;
  if (receiptOpen && o) { const d = document.createElement('div'); d.className = 'pop'; d.innerHTML = paper(o, 'receipt') + `<button type="button" class="x" aria-label="${t('close')}">×</button>`; d.querySelector('.x').onclick = () => { receiptOpen = false; hud(); }; float.append(d); const left = d.getBoundingClientRect().left; popLeft = left - stage.left < 340 ? left : 0; }
  float.querySelector('.hand')?.remove();
  if (held && !drag) { const d = document.createElement('button'); d.type = 'button'; d.className = 'hand'; const c = held.k === 'cup' ? shift.cup(held.id) : null; d.innerHTML = `<span>${t('inHand')}: <b>${held.k === 'new' ? t('cup') + ' ' + held.size : c ? t('cup') + ' ' + c.size + ' № ' + shift.order(c.order)?.no : held.k === 'carton' ? t(held.type) : t(held.k)}</b></span><i aria-label="${t('close')}">×</i>`; d.onclick = () => setHeld(null); float.append(d); }
}
const extras = l => l.drink === 'americano' ? '' : l.drink === 'raf' ? `<small>${t('cream')}</small>` : `<small><span>${t(l.milk)}</span><span>${l.syrup ? t('vanilla') : t('noSyrup')}</span></small>`;
function cupIcon(drink, size = 'M', px = 54) {
  const cv = document.createElement('canvas'); cv.width = cv.height = px * 2; const c = cv.getContext('2d'), k = px * 2 / 176; c.scale(k, k); A.cupArt(c, 88, 164, A.ideal(drink, size), {}); return cv;
}
/* Дешёвое обновление каждый кадр: только то, что изменилось. */
const ring = {};
function pulse() {
  const w = shift.w, run = (spot, on, target) => { const c = shift.cupAt(spot); return on && c ? level(c) / target : 0; };
  const v1 = Math.max(run('spout0', w.groups[0].on, SHOT), run('spout1', w.groups[1].on, SHOT), run('water', w.water.on, FULL));
  [0, v1, w.steam ? w.pitcher.foam : 0, 0].forEach((v, i) => {
    const r = Math.round(v * 40), waiting = i === 0 && w.orders.some(o => o.state === 'offered'), key = r + '|' + waiting; if (ring[i] === key) return; ring[i] = key;
    const b = dock.querySelector(`[data-go="${i}"]`); b.style.setProperty('--p', Math.min(1, r / 40)); b.classList.toggle('run', r > 0); b.classList.toggle('near', i === 1 && r >= 32); b.classList.toggle('over', i === 1 && r > 48); const em = b.querySelector('em'); em.hidden = !waiting; em.textContent = '1';
  });
  const s = Math.max(0, Math.min(3, Math.floor(cam.to / STATION_W))); if (ring.s !== s) { ring.s = s; dock.querySelectorAll('[data-go]').forEach((b, i) => b.toggleAttribute('aria-current', i === s)); }
  if (!shift.p.calm && !w.replay) shift.accepted().forEach(o => { const v = Math.round(o.patience * 50); if (ring['o' + o.id] === v) return; const el = top.querySelector(`[data-id="${o.id}"] s`); if (el) { el.hidden = false; el.style.setProperty('--w', o.patience); } });
}

/* ---------- окна ---------- */
let modalClose = null;
function modal(html, { reason = 'card', cls = '', close = null } = {}) {
  const back = document.activeElement, m = document.createElement('div'); m.className = 'veil'; m.innerHTML = `<div class="card ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
  float.querySelectorAll('.veil').forEach(x => x.remove()); stops.clear(); stops.add(reason); shift.holdPour(false); shift.holdSteam(false); if (drag) { drag = null; held = null; } press = null;
  float.append(m); sound?.quiet(true); m.firstChild.focus({ preventScroll: true });
  const done = after => { if (!m.isConnected) return; m.remove(); modalClose = null; stops.delete(reason); sound?.quiet(false); hudKey = ''; hud(); back?.focus?.({ preventScroll: true }); after?.(); wake(); };
  modalClose = close === false ? null : () => done(close);
  m.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = [...m.querySelectorAll('button:not(:disabled),input,a[href]')]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus(); } });
  wake(); return { el: m.firstChild, done };
}
const faceTag = '<canvas class="face" width="144" height="144" aria-hidden="true"></canvas>';
function dana(s, button, after) {
  const { el, done } = modal(`<div class="talk">${faceTag}<div><h2>${t('dana')} <small>${t('danaRole')}</small></h2><p>${s}</p></div></div><div class="btns"><button type="button" class="go">${button}</button></div>`, { close: after });
  portrait(el.querySelector('.face'), 'dana'); el.querySelector('.go').onclick = () => done(after);
}

/* Один и тот же «документ» для чека, сверки и разбора. */
function paper(o, source, live = false) {
  const v = (field, value, i = 0) => { const a = `class="v" data-field="${field}" data-line="${i}" data-value='${JSON.stringify(value ?? null)}'`, s = valueText(field, value); return live ? `<button type="button" ${a}>${s}</button>` : `<span ${a}>${s}</span>`; };
  const lines = (list, price) => list.map((l, i) => `<li><div>${v('drink', l.drink, i)}</div><div>${v('size', l.size, i)}${v('qty', l.qty, i)}</div>${l.milk ? `<div>${v('milk', l.milk, i)}${l.drink === 'raf' ? '' : v('syrup', l.syrup, i)}</div>` : ''}${price ? `<div class="sum">${l.qty} × ${money(l.price)}</div>` : ''}</li>`).join('');
  if (source === 'receipt') return `<div class="paper receipt"><h3>qala coffee</h3><p>${t('receipt')} ${v('no', o.no)}</p><small>${t(o.channel)}</small><ul>${lines(o.lines, true)}</ul><p class="total"><span>${t('total')}</span><b>${money(o.total)}</b></p><small>${t('paid')}</small></div>`;
  if (source === 'tablet') return `<div class="paper screen"><h3>${t('tablet')}</h3><p>${t('order')} ${v('no', o.screens.tablet.no)}</p><ul>${lines(o.screens.tablet.lines)}</ul></div>`;
  if (source === 'basket') return `<div class="paper phone"><h3>${t('basket')}</h3><p>${t('order')} ${v('no', o.no)}</p><ul>${lines(o.lines, true)}</ul></div>`;
  if (source === 'board') return `<div class="paper board"><h3>${t('ready')}</h3><p>${v('no', o.screens.board.no)}</p></div>`;
  const used = o.id ? [...new Set(shift.w.cups.filter(c => c.order === o.id && c.label !== null).map(c => c.label)), shift.nextLabel(o.id)?.index].filter(x => x !== undefined) : [0];
  const labels = [...new Set(used)].map(i => o.screens.labels[i]);
  return labels.length ? `<div class="stickers">${labels.map(l => `<div class="paper sticker"><p>${v('no', l.no)}</p><ul><li><div>${v('drink', l.drink, l.line)}</div><div>${v('size', l.size, l.line)}</div></li></ul></div>`).join('')}</div>` : `<p class="none">${t('noLabel')}</p>`;
}
const cell = b => ({ field: b.dataset.field, line: +b.dataset.line, value: JSON.parse(b.dataset.value) });
function openCompare(first) {
  const o = shift.order(); if (!o || !running()) return;
  const sources = ['tablet', 'label', 'board', ...(o.story ? ['basket'] : [])]; let source = first || 'tablet', a = null, b = null;
  const { el, done } = modal('', { reason: 'compare', cls: 'wide compare' });
  const draw = () => {
    a = b = null;
    el.innerHTML = `<header><h2>${t('compareTitle')} № ${o.no}</h2><button type="button" class="x" aria-label="${t('close')}">×</button></header><div class="tabs" role="tablist">${sources.map(s => `<button type="button" role="tab" data-s="${s}" aria-selected="${s === source}">${t(s)}</button>`).join('')}</div>
      <div class="pair"><div data-side="a">${paper(o, 'receipt', !o.found)}</div><div data-side="b">${paper(o, source, !o.found)}</div></div><div class="result" role="status"><p>${o.found ? t('marked') : t('compareHow')}</p></div><div class="btns"><button type="button" class="ok">${o.found ? t('got') : t('allMatch')}</button></div>`;
    el.querySelector('.x').onclick = el.querySelector('.ok').onclick = () => { if (o.no === 46) compared = true; done(); };
    el.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { source = x.dataset.s; draw(); });
    if (o.found && source === o.defect.source) paint(el, o.defect);
    el.querySelectorAll('button.v').forEach(x => x.onclick = () => {
      const side = x.closest('[data-side]').dataset.side; el.querySelectorAll(`[data-side="${side}"] .v`).forEach(q => q.classList.remove('sel')); x.classList.add('sel'); if (side === 'a') a = x; else b = x;
      const msg = el.querySelector('.result'); if (!a || !b) { msg.innerHTML = `<p>${t('pickSecond')}</p>`; return; }
      const verdict = comparePick(o, source, cell(a), cell(b));
      if (verdict !== 'found') { msg.innerHTML = `<p>${t({ same: 'same', 'different-fields': 'differentFields', 'other-line': 'otherLine' }[verdict])}</p>`; sound?.play('tap'); return; }
      paint(el, o.defect); el.querySelectorAll('button.v,.tabs button').forEach(q => { q.disabled = true; }); sound?.play('found');
      msg.innerHTML = `<div class="talk">${faceTag}<p>${danaFound({ ...o.defect, drink: o.lines[0].drink })}</p></div>`; portrait(msg.querySelector('.face'), 'dana', 'happy');
      const ok = el.querySelector('.ok'); ok.textContent = t('mark'); ok.classList.add('go'); ok.onclick = () => done(() => { shift.markFound(o.id); hudKey = ''; hud(); toast(t('marked')); }); ok.focus({ preventScroll: true }); msg.scrollIntoView({ block: 'nearest' });
    });
  };
  draw();
}
function paint(el, d) {
  const mark = (side, value) => [...el.querySelectorAll(`[data-side="${side}"] .v[data-field="${d.field}"]`)].filter(x => { const c = cell(x); return c.value === value && c.line === d.line; }).forEach(x => x.classList.add('diff'));
  mark('a', d.expected); mark('b', d.actual);
}
const facts = (o, e, a) => `<div class="pair"><div data-side="a"><h4>${e}</h4>${paper(o, 'receipt')}</div><div data-side="b"><h4 class="bad">${a}</h4>${paper(o, o.defect.source)}</div></div>`;
function openMisled(o) {
  const d = o.defect, { el, done } = modal(`<header><h2>${t('misledTitle')}</h2></header><p>${t(d.source === 'label' ? 'misledLabel' : 'misledTablet')}</p>${facts(o, `${t('expected')}: ${valueText(d.field, d.expected)}`, `${t(d.source)}: ${valueText(d.field, d.actual)}`)}<p>${t('misledEnd')}</p><div class="btns"><button type="button" class="go">${t('fix')}</button></div>`, { cls: 'wide' });
  paint(el, d); el.querySelector('.go').onclick = () => done();
}
function after47(o, end) {
  const { el, done } = modal(`${facts(o, t('after47e'), t('after47a'))}<div class="talk">${faceTag}<div><h2>${t('dana')}</h2><p>${t(o.tries ? 'missed' : 'caught')}</p><p class="ask">${t('after47q')}</p><p>${t('after47next')}</p></div></div><div class="btns"><button type="button" class="go">${t('cont')}</button></div>`, { cls: 'wide story', close: end });
  paint(el, o.defect); portrait(el.querySelector('.face'), 'dana'); el.querySelector('.go').onclick = () => done(end);
}
function openRecipe(drink) {
  if (!running()) return; const { el, done } = modal(`<header><h2>${t(drink)}</h2><button type="button" class="x" aria-label="${t('close')}">×</button></header><div class="recipe"><div class="pic"></div><ol>${recipe(drink).map(s => `<li>${s}</li>`).join('')}</ol></div><div class="btns"><button type="button" class="go">${t('got')}</button></div>`);
  el.querySelector('.pic').append(cupIcon(drink, 'M', 150)); el.querySelector('.x').onclick = el.querySelector('.go').onclick = () => done();
}

/* ---------- повтор заказа ---------- */
function startReplay(base) { timers = []; pops = []; held = null; receiptOpen = false; float.querySelector('.note')?.remove(); shift.startReplay(base); hudKey = ''; hud(); go(1); cam.x = cam.to; wake(); }
function leaveReplay() { timers = []; pops = []; held = null; receiptOpen = false; shift.endReplay(); hudKey = ''; hud(); const o = shift.order(); if (o) goOrder(o.id); else go(0); if (shift.w.story === 'intro') onEvent({ type: 'story-intro' }); wake(); }
function replayDone(o) {
  const base = shift.p.history.find(h => h.base.no === o.no)?.base || o;
  const { el, done } = modal(`<header><h2>${t('replayDone')}</h2></header><p>${t('replayDoneText')}</p><div class="btns"><button type="button" class="ok">${t('again')}</button><button type="button" class="go">${t('toQueue')}</button></div>`, { close: leaveReplay });
  el.querySelector('.ok').onclick = () => done(() => startReplay(base)); el.querySelector('.go').onclick = () => done(leaveReplay);
}

/* ---------- меню, звук, сохранение ---------- */
const app = {
  get shift() { return shift; }, modal, money, paper, cupIcon, portrait, startReplay, exit, dirty,
  saved(n) { slot = n; savedMark = saves.mark(shift.p); }, forget(n) { if (slot === n) { slot = 0; savedMark = ''; } }, begin,
  sound: () => soundOn, setSound(on) { soundOn = on; try { localStorage.setItem(KEY + '_sound', on ? 'on' : 'off'); } catch { /* хранилище закрыто */ } loadSound(); sound?.mute(!on); },
  setLang(l) { setLang(l); dropChunks(); buildHud(); hud(); Object.keys(ring).forEach(k => delete ring[k]); pulse(); },
  redraw() { dropChunks(); hudKey = ''; hud(); render(); },
};
async function openMenu(part) {
  if (!running()) return; stops.add('loading');
  try { const m = await import('./menu.js?v=6'); stops.delete('loading'); m.open(app, part); } catch (e) { stops.delete('loading'); wake(); throw e; }
}
async function loadSound() { if (sound || !soundOn) return; const m = await import('./sound.js?v=6'); sound = m.create(); sound?.mute(!soundOn); }
function dirty() { return shift.p.served > 0 && saves.mark(shift.p) !== savedMark; }
/* Новая смена с чистой стойкой: с нуля или с прогрессом из ячейки. */
function begin(progress, n = 0) {
  timers = []; pops = []; held = drag = press = null; receiptOpen = false; pourProgress = idle = 0; float.querySelectorAll('.note,.toast').forEach(x => x.remove());
  shift = freshShift(progress); slot = n; savedMark = saves.mark(shift.p); compared = shift.p.served > 1;
  Object.keys(ring).forEach(k => delete ring[k]); dropChunks(); hudKey = ''; hud(); go(0); cam.x = cam.to; if (!progress) toast(t('how'), 7); wake();
}
function leave() { if (parent !== window) parent.postMessage({ type: 'qala-barista-close' }, location.origin); else location.href = '../learn.html#qa-1'; }
/* Прогресс не теряем молча: перед выходом предлагаем ячейку. */
function exit() {
  if (!dirty()) return leave();
  const n = slot || saves.SLOTS.find(x => !saves.read(x));
  const { el, done } = modal(`<header><h2>${t('leaveTitle')}</h2><button type="button" class="x" aria-label="${t('close')}">×</button></header><p>${t('served')}: ${shift.p.served}. ${t('tips')}: ${money(shift.p.tips)}.</p><div class="btns"><button type="button" class="exit">${t('leaveNo')}</button><button type="button" class="go">${n ? t('leaveSave').replace('{n}', n) : t('leavePick')}</button></div>`);
  el.querySelector('.x').onclick = () => done(); el.querySelector('.exit').onclick = leave;
  el.querySelector('.go').onclick = () => { if (n && saves.write(n, shift.p)) leave(); else done(() => openMenu('saves')); };
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { shift.holdPour(false); shift.holdSteam(false); press = drag = null; sound?.quiet(true); if (!stops.size) openMenuHidden(); } else wake();
});
/* Ушли со вкладки — по возвращении игра стоит на паузе, пока игрок сам не продолжит. */
function openMenuHidden() { stops.add('hidden'); const { el, done } = modal(`<header><h2>${t('pause')}</h2></header><div class="btns"><button type="button" class="ok">${t('toLesson')}</button><button type="button" class="go">${t('resume')}</button></div>`, { reason: 'hidden' }); el.querySelector('.ok').onclick = exit; el.querySelector('.go').onclick = () => done(); }
addEventListener('resize', resize);
/* «Назад» в уроке открывает настройки, а не закрывает игру. */
addEventListener('message', e => { if (e.origin === location.origin && e.source === parent && e.data?.type === 'qala-barista-settings') openMenu(); });

buildHud(); hud(); resize();
new ResizeObserver(resize).observe(stageEl);
if (!params.has('new') && saves.any()) {
  const { el, done } = modal(`<header><h2>${t('title')}</h2></header><p>${t('startSaves')}</p><div class="saves"></div><div class="btns"><button type="button" class="ok">${t('toLesson')}</button><button type="button" class="go">${t('newGame')}</button></div>`, { close: () => begin() });
  saves.slotList(el.querySelector('.saves'), app, { load: (n, progress) => done(() => begin(progress, n)) });
  el.querySelector('.ok').onclick = exit; el.querySelector('.go').onclick = () => done(() => begin());
} else {
  toast(t('how'), 7);
  // Как только игрок начал действовать, открываем ему всю рабочую поверхность.
  const intro = float.querySelector('.toast');
  document.addEventListener('pointerdown', () => intro.remove(), { once: true, capture: true });
}
performance.mark('first-scene');
setTimeout(loadSound, 400);
if (params.has('test')) window.__game = { get shift() { return shift; }, items, targets, hint, cam, stops, sx, sy, step: s => { for (let i = 0; i < s * 50; i++) step(0.02); render(); }, chunks, pops, timers, render, go };
