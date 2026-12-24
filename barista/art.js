/* Рисунок кофейни. Единица — «мировой» пиксель: y = 0 — дальний край стойки, вверх — минус. Растровых файлов нет. */
import { t } from './text.js?v=20';
import { FULL, SHOT, RECIPE, addedSyrup, DRINKS, SIZES, line as orderLine } from './orders.js?v=20';

const INK = '#4a2a1d', TAU = Math.PI * 2;
export const CUP = { S: { h: 104, w: 38, b: 28 }, M: { h: 126, w: 43, b: 31 }, L: { h: 150, w: 48, b: 34 } };
export const FONT = '"Segoe UI", "Helvetica Neue", Roboto, Arial, sans-serif';
export const MONO = 'Consolas, "Roboto Mono", Menlo, monospace';

/* ---- мелкие помощники ---- */
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
const fill = (c, f) => { c.fillStyle = f; c.fill(); };
const line = (c, s = INK, w = 4) => { c.strokeStyle = s; c.lineWidth = w; c.stroke(); };
const box = (c, x, y, w, h, r, f, s = INK, lw = 4) => { rr(c, x, y, w, h, r); if (f) fill(c, f); if (s) line(c, s, lw); };
const oval = (c, x, y, rx, ry, f, s = INK, lw = 4, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); if (f) fill(c, f); if (s) line(c, s, lw); };
const path = (c, d, f, s = INK, lw = 4) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(p); } };
const vgrad = (c, y0, y1, ...stops) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
const hgrad = (c, x0, x1, ...stops) => { const g = c.createLinearGradient(x0, 0, x1, 0); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
export function text(c, s, x, y, size, color = INK, align = 'center', weight = 700, font = FONT, max) {
  c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color;
  if (max) c.fillText(s, x, y, max); else c.fillText(s, x, y);
}
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`;
const shadow = (c, x, y, rx, a = 0.18) => { c.beginPath(); c.ellipse(x, y, rx, rx * 0.2, 0, 0, TAU); fill(c, `rgba(60,25,10,${a})`); };

/* ================= Улица и стены ================= */
export const WINDOWS = [{ x: 50, y: -480, w: 480, h: 370 }, { x: 2580, y: -480, w: 580, h: 370 }];
const DOOR = { x: 606, y: -434, w: 148, h: 435 };
const GLASS = [...WINDOWS, DOOR];

// Движение за стеклом идёт по часам смены. Неподвижная улица остаётся в кеше.
const clouds = [[0, 5, 54, 1], [270, 3, 38, 0.68], [465, 5, 54, 0.85]];
export function sky(c, time, left, right) {
  for (const w of GLASS) {
    if (w.x > right || w.x + w.w < left) continue;
    c.save(); rr(c, w.x, w.y, w.w, w.h, w === DOOR ? 6 : 26); c.clip();
    // Ветер и полёт непрерывны между окном и дверью.
    c.translate(0, -480);
    for (const [start, speed, y, scale] of clouds) {
      const offset = (start + time * speed) % 780;
      for (let x = offset + 780 * Math.floor((w.x - offset) / 780); x < w.x + w.w; x += 780) {
        if (x + 146 * scale < w.x) continue;
        c.save(); c.translate(x, y); c.scale(scale, scale);
        path(c, 'M0 0h146q-15-18-35-12q-33-42-62-6q-30-6-49 18Z', 'rgba(255,255,245,.76)', null);
        c.restore();
      }
    }
    const lead = (170 + time * 34) % 960;
    for (let i = 0; i < 2; i++) {
      const x = lead + i * 29 + 960 * Math.round((w.x + w.w / 2 - lead - i * 29) / 960);
      const y = 89 - i * 16 + 6 * Math.sin(time * 1.2 + i);
      const wing = 3 + 5 * Math.sin(time * 8 + i);
      c.beginPath(); c.moveTo(x - 11, y - wing);
      c.quadraticCurveTo(x - 4, y - 5, x, y);
      c.quadraticCurveTo(x + 4, y - 7, x + 11, y - wing - 2);
      line(c, '#52758d', 2.5);
    }
    c.restore();
  }
}

function outside(c, w) {
  const door = w === DOOR, east = w === WINDOWS[1];
  c.save(); rr(c, w.x, w.y, w.w, w.h, door ? 6 : 26); c.clip();
  // Одна линия горизонта, дорога и тротуар на всю улицу.
  c.translate(door ? 412 : w.x, -480);
  c.scale(east ? w.w / 480 : 1, 1);
  c.fillStyle = vgrad(c, 0, 210, '#72c4e2', '#bde9ed', '#ffe1b5'); c.fillRect(0, 0, 480, 370);
  if (!door && !east) {
    const sun = c.createRadialGradient(391, 73, 31, 391, 73, 132);
    sun.addColorStop(0, 'rgba(255,242,184,.75)'); sun.addColorStop(1, 'rgba(255,242,184,0)');
    c.fillStyle = sun; c.fillRect(250, 0, 230, 215);
    oval(c, 391, 73, 32, 32, '#fff7c8', null);
  }
  c.save();
  if (east) { c.translate(480, 42); c.scale(-1, 0.86); }
  // Светлые склоны и снежные гребни Заилийского Алатау.
  path(c, 'M0 173L67 115 111 152 191 58 255 130 307 89 381 157 438 115 480 154V370H0Z', vgrad(c, 65, 204, '#7285b9', '#a6c2d8'), null);
  path(c, 'M0 173L67 115 53 158 68 163 0 206Z M75 196L191 58 174 121 184 120 134 179Z M205 169L307 89 292 132 302 129 259 181Z M337 189L438 115 421 161 370 193Z', '#d2dbea', null);
  path(c, 'M140 118L191 58 240 113 210 98 215 114 190 89 176 114 172 101Z M264 123L307 89 348 127 317 111 311 129 302 107 291 118 291 112Z M38 140L67 115 93 137 75 132 66 141 61 129Z M407 138L438 115 459 135 441 129 430 140 429 130Z', '#fffaf0', null);
  path(c, 'M0 173Q32 148 105 186L188 157 259 189 349 145 435 175 480 153V322H0Z', '#77a4aa', null);
  path(c, 'M0 230Q62 173 139 213Q191 208 262 172Q323 214 381 207Q450 173 480 192V310H0Z', vgrad(c, 178, 280, '#4c8889', '#a7c789'), null);
  c.restore();
  if (!door && !east) {
    // Башня на Кок-Тобе.
    path(c, 'M253 178L260 114H264L271 178L262 162Z', '#f1f3ed', '#748793', 1.5);
    path(c, 'M262 116V72', null, '#f9f7e7', 3);
    path(c, 'M262 72v8m0 11v7m0 9v8', null, '#c8584b', 3);
    [112, 126, 140].forEach((y, i) => box(c, 256 - i * 2, y, 12 + i * 4, 6, 2, '#e97859', '#ffefce', 1.5));
  }
  // Фасады вдали теплее, окна в тени голубые.
  const houses = east || door
    ? [[-10, 128, 95, '#d77c62'], [92, 106, 87, '#f2c580'], [185, 146, 66, '#e9986f'], [258, 119, 92, '#f3cc85'], [358, 94, 53, '#db8063'], [416, 138, 74, '#f3bd71']]
    : [[-10, 88, 70, '#f2b56b'], [66, 122, 54, '#e98e6c'], [126, 96, 74, '#f7d08a'], [206, 138, 50, '#d97b63'], [262, 104, 80, '#f0c27c'], [348, 128, 56, '#ec9a72'], [410, 94, 90, '#f6cf93']];
  houses.forEach(([x, h, hw, f], i) => {
    const y = 370 - h;
    c.fillStyle = f; c.fillRect(x, y, hw, h);
    c.fillStyle = 'rgba(123,65,56,.28)'; c.fillRect(x, y, 12, h);
    box(c, x - 2, y - 4, hw + 4, 7, 2, '#ac6554', null);
    box(c, x + hw - 24, y - 12, 15, 8, 1, '#cc7658', null);
    for (let a = 16; a < hw - 10; a += 17) for (let b = 12; b < h - 40; b += 21) {
      c.fillStyle = (a + b + i) % 4 ? '#fff0c6' : '#9ab9be'; c.fillRect(x + a, y + b, 9, 13);
    }
  });
  const trees = east || door ? [42, 90, 174, 259, 345, 382, 461] : [29, 130, 189, 302, 420, 466];
  trees.forEach((x, i) => {
    const y = 294 - i % 2 * 17;
    box(c, x - 3, y, 6, 332 - y, 1, '#825337', null);
    oval(c, x, y, 26, 28, '#377964', null);
    oval(c, x - 10, y - 10, 20, 19, '#68a86b', null); oval(c, x + 9, y - 16, 16, 19, '#9bc868', null);
  });
  c.fillStyle = '#dcc9b4'; c.fillRect(0, 370, 480, 112);
  c.fillStyle = '#bca99b'; c.fillRect(0, 380, 480, 4);
  c.fillStyle = '#838999'; c.fillRect(0, 330, 480, 40); c.fillStyle = '#e3dbd1'; c.fillRect(0, 324, 480, 8);
  c.fillStyle = '#f4f0e8'; for (let x = -10; x < 480; x += 70) c.fillRect(x, 352, 36, 5);
  c.restore();
}
export function doorFrame(c) {
  c.save();
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(620, -430); c.lineTo(670, -430); c.lineTo(622, -200); c.lineTo(606, -200); c.fill();
  box(c, 604, -150, 152, 18, 0, '#8a4f2b', INK, 3); box(c, 738, -230, 12, 62, 6, '#f2b63c', INK, 3);
  box(c, 741, -225, 3, 42, 1.5, '#fff2b6', null);
  path(c, 'M644-390L680-420 716-390', null, '#7b4c39', 3);
  oval(c, 680, -420, 4, 4, '#ebae51', INK, 2);
  box(c, 628, -386, 114, 60, 11, 'rgba(42,55,35,.19)', null);
  box(c, 624, -392, 112, 60, 9, vgrad(c, -392, -332, '#32a69c', '#106e67'), INK, 3);
  box(c, 630, -386, 100, 48, 6, null, '#fbd18b', 1.5);
  text(c, 'qala', 680, -372, 24, '#fff'); text(c, 'coffee', 680, -350, 17, '#ffe2a0');
  c.restore();
}
export function windowFrame(c, w, plant) {
  c.save();
  c.translate(w.x, w.y);
  c.save(); rr(c, 0, 0, w.w, w.h, 24); c.clip();
  c.fillStyle = vgrad(c, 0, 40, 'rgba(37,37,59,.26)', 'rgba(37,37,59,0)'); c.fillRect(0, 0, w.w, 40);
  path(c, 'M50 0h57L0 263V118Z M125 0h14L49 217H35Z', 'rgba(255,255,255,.21)', null);
  c.translate(w.w, 0);
  path(c, 'M-17 0h41L-77 228h-36Z M-6 98L0 84v38l-60 144h-15Z', 'rgba(255,255,255,.17)', null);
  c.restore();
  c.translate(-w.x, -w.y);
  rr(c, w.x, w.y, w.w, w.h, 26); line(c, INK, 22); line(c, '#b87443', 14); rr(c, w.x + 4, w.y + 4, w.w - 8, w.h - 8, 22); line(c, '#d99a62', 3);
  const n = w.w > 500 ? 3 : 2;
  for (let i = 1; i < n; i++) {
    const x = w.x + w.w * i / n;
    box(c, x - 6, w.y + 6, 12, w.h - 12, 0, '#b87443', INK, 3);
    c.fillStyle = '#f1b679'; c.fillRect(x - 4, w.y + 8, 3, w.h - 16);
  }
  box(c, w.x - 13, w.y + w.h + 8, w.w + 36, 19, 6, 'rgba(92,39,12,.23)', null);
  box(c, w.x - 18, w.y + w.h - 2, w.w + 36, 20, 7, '#bd7745');
  box(c, w.x - 15, w.y + w.h, w.w + 30, 7, 4, '#f9c78b', null);
  if (plant && w === WINDOWS[1]) {
    c.save(); c.translate(3050, -102); c.scale(0.82, 0.82);
    shadow(c, 4, 0, 47);
    for (const [x, y, a] of [[-21, -148, -0.46], [6, -187, 0.1], [44, -157, 0.6], [1, -130, -0.15], [58, -109, 1.1], [-16, -104, -0.98], [25, -108, 0.48]]) {
      c.beginPath(); c.moveTo(0, -64); c.quadraticCurveTo(x * 0.24, y + 18, x, y); line(c, '#376849', 5);
      c.save(); c.translate(x, y); c.rotate(a);
      path(c, 'M0 26Q-33-2 0-29Q32 0 0 26Z', a < 0 ? '#5fa06a' : '#93bf68', INK, 3);
      path(c, 'M0 24V-14M0 4l8-7M0 10l-8-9', null, '#36724c', 2.5);
      c.restore();
    }
    path(c, 'M-35-67H35L26 0H-26Z', hgrad(c, -35, 35, '#58cdb7', '#208079'));
    box(c, -39, -77, 78, 15, 5, '#66d6bb', INK, 3);
    path(c, 'M-29-36l14 10 15-10 15 10 14-10', null, '#ffd084', 5);
    c.restore();
  }
  c.restore();
}

export function bus(c, b, time, drawRider) {
  if (b.x < -560 || b.x > 3700) return;
  GLASS.forEach(w => {
    if (b.x + 330 < w.x || b.x - 330 > w.x + w.w) return;
    c.save(); rr(c, w.x, w.y, w.w, w.h, w === DOOR ? 6 : 24); c.clip();
    const y = -132, bob = b.to !== null ? Math.sin(time * 18) * 1.5 : 0;
    c.translate(b.x, y + bob);
    oval(c, 0, 11, 277, 11, 'rgba(40,37,64,.38)', null);
    box(c, -151, -199, 202, 18, 8, '#c6d5d5', INK, 3);
    box(c, -290, -190, 580, 170, 26, vgrad(c, -190, -20, '#65cc9c', '#1f9c77', '#168065'));
    box(c, -263, -184, 290, 6, 3, '#a0e6bf', null);
    c.fillStyle = '#ffe078'; c.fillRect(-288, -72, 576, 14);
    c.fillStyle = '#ffefb2'; c.fillRect(-288, -76, 576, 3);
    const glass = vgrad(c, -168, -94, '#81b7c8', '#d3ede7');
    for (let i = 0; i < 5; i++) {
      const x = -268 + i * 98;
      box(c, x, -168, 84, 74, 12, glass, INK, 3);
      c.save(); c.translate(x, -168); rr(c, 2, 2, 80, 70, 10); c.clip();
      box(c, 2, 52, 34, 28, 8, '#51849a', null); box(c, 64, 50, 22, 30, 7, '#51849a', null);
      // Пассажир сидит в последнем окне, между вертикальными стойками витрины.
      if (i === 4 && drawRider) { c.save(); c.translate(42, 156); c.scale(0.55, 0.55); drawRider(c); c.restore(); }
      path(c, 'M26 0H44L11 74H-7Z M54 0H60L27 74H21Z', 'rgba(255,255,255,.23)', null);
      c.restore();
    }
    box(c, 226, -168, 56, 132, 10, glass, INK, 3);
    path(c, 'M254-167V-36M227-94H281', null, '#365059', 4);
    box(c, 60, -187, 150, 16, 5, '#20303a', null); text(c, '12  Алматы', 135, -178, 14, '#ffd257', 'center', 700, MONO);
    box(c, -270, -52, 44, 20, 5, '#206353', null);
    path(c, 'M-264-46h32M-264-39h32M-114-35H103', null, '#5bba91', 3);
    [-180, 170].forEach(x => {
      c.save(); c.translate(x, -16); c.rotate(b.x / 30);
      oval(c, 0, 0, 30, 30, '#313342'); oval(c, 0, 0, 18, 18, '#b8c4cf', '#242838', 3);
      for (let i = 0; i < 5; i++) { oval(c, 0, 11, 2.5, 2.5, '#485566', null); c.rotate(TAU / 5); }
      oval(c, 0, 0, 5, 5, '#eef7ee', null);
      c.restore();
    });
    box(c, -292, -59, 12, 23, 5, '#f46446', INK, 2.5);
    oval(c, 280, -50, 7, 10, '#fff1a8', INK, 3);
    c.restore();
  });
}

function plank(c, x, y, w, h, base, edge) {
  c.fillStyle = base; c.fillRect(x, y, w, h);
  c.strokeStyle = edge; c.lineWidth = 2; c.globalAlpha = 0.35;
  for (let i = 0; i < 3; i++) { const yy = y + h * (0.25 + i * 0.25); c.beginPath(); c.moveTo(x + 6, yy); c.bezierCurveTo(x + w * 0.3, yy - 7, x + w * 0.6, yy + 8, x + w - 6, yy); c.stroke(); }
  c.globalAlpha = 1;
}
function jar(c, x, y, f) {
  c.save(); c.translate(x, y);
  box(c, 4, -60, 49, 60, 10, 'rgba(115,60,36,.13)', null);
  box(c, 0, -64, 46, 64, 10, 'rgba(253,255,245,.67)', INK, 3);
  const h = 38 + (x % 13);
  box(c, 4, -h, 38, h - 4, 7, f, null);
  for (let i = 0; i < 12; i++) {
    const cx = 10 + (i * 11 % 27), cy = -10 - (i * 7 % (h - 16)), a = (i + x) % 4;
    oval(c, cx, cy, 5, 3, 'rgba(39,22,14,.25)', null, 0, a);
    oval(c, cx, cy - 1, 3, 1, 'rgba(255,239,186,.34)', null, 0, a);
  }
  box(c, 14, -34, 23, 18, 4, '#fff2ce', '#ad7854', 1.5);
  oval(c, 25, -25, 5, 3, f, null, 0, -0.7);
  box(c, -2, -76, 50, 15, 5, vgrad(c, -76, -61, '#e4a369', '#985632'), INK, 3);
  box(c, 7, -54, 5, 41, 3, 'rgba(255,255,255,.62)', null);
  box(c, 4, -73, 18, 3, 1, '#ffcd8b', null);
  c.restore();
}
function shelf(c, x, y, w) {
  box(c, x + 5, y + 10, w, 16, 5, 'rgba(123,71,36,.17)', null);
  for (const sx of [x + 30, x + w - 30]) {
    box(c, sx - 6, y + 14, 12, 24, 4, '#965534', INK, 3);
    oval(c, sx, y + 29, 2.5, 2.5, '#edbf7a', null);
  }
  box(c, x, y, w, 16, 5, vgrad(c, y, y + 16, '#e6a268', '#a86335'));
  box(c, x + 5, y + 2, w - 10, 3, 1.5, '#ffd497', null);
}
function lamp(c, x, top, y) {
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x, top); c.lineTo(x, y - 40); c.stroke();
  c.save(); c.translate(x, y);
  const g = c.createRadialGradient(0, 10, 8, 0, 10, 158);
  g.addColorStop(0, 'rgba(255,245,158,.85)'); g.addColorStop(1, 'rgba(255,226,140,0)');
  c.fillStyle = g; c.fillRect(-158, -148, 316, 316);
  path(c, 'M-40 3H40L128 179H-128Z', vgrad(c, 3, 179, 'rgba(255,250,194,.63)', 'rgba(255,248,190,0)'), null);
  box(c, -10, -55, 20, 15, 5, '#dc9a4e', INK, 3);
  oval(c, 0, 4, 14, 14, '#fffae2', '#a86c34', 2.5);
  path(c, 'M-43 0Q-41-45 0-46Q42-46 43 0Z', hgrad(c, -43, 43, '#ee7852', '#ff9466', '#cd5239'));
  path(c, 'M-29-14Q-26-26-14-31', null, '#ffc197', 5);
  box(c, -47, -6, 94, 11, 5, '#e46a4c', INK, 3);
  box(c, -42, 0, 84, 3, 1.5, '#ffce85', null);
  c.restore();
}

/* Слой 1: стена. Рисуется один раз на участок и хранится картинкой. */
export function wall(c, station, top, owned) {
  const x0 = station * 800;
  c.fillStyle = vgrad(c, Math.min(top, -600), 0, '#f3d7a7', '#fbe9c9'); c.fillRect(x0 - 4, top, 812, -top + 10);
  // панели и плитка внизу
  c.fillStyle = 'rgba(255,248,221,.22)'; for (let x = x0; x < x0 + 800; x += 80) c.fillRect(x, top, 40, -top);
  // В портретном режиме над лампами виден резной карниз.
  if (top < -654) {
    box(c, x0 - 4, -724, 810, 45, 0, '#825335', INK, 4);
    c.fillStyle = '#cb804a'; c.fillRect(x0 - 4, -717, 810, 29);
    for (let x = x0 + 40; x < x0 + 800; x += 80) {
      path(c, `M${x - 29}-702h12l17-11 17 11h12M${x - 17}-702l17 10 17-10`, null, '#f9c97f', 3);
      oval(c, x, -702, 5, 5, '#226f69', null);
    }
    c.fillStyle = vgrad(c, -677, -654, 'rgba(109,56,20,.25)', 'rgba(109,56,20,0)'); c.fillRect(x0 - 4, -677, 810, 23);
  }
  if (station === 1 || station === 2) {
    c.fillStyle = '#c9ddd4'; c.fillRect(x0 - 4, -330, 812, 330);
    for (let r = 0; r < 7; r++) {
      const y = -330 + r * 48;
      const pale = vgrad(c, y, y + 44, '#f8fbf6', '#edf5ee'), mint = vgrad(c, y, y + 44, '#c8e9df', '#aed7cc');
      for (let i = -1; i < 11; i++) {
        const x = x0 + i * 80 + (r % 2 ? 40 : 0);
        box(c, x + 2, y, 76, 45, 5, (i * 7 + r * 3) % 5 === 0 ? mint : pale, null);
        box(c, x + 6, y + 2, 65, 3, 2, 'rgba(255,255,255,.6)', null);
      }
    }
    c.fillStyle = vgrad(c, -330, -291, 'rgba(69,50,33,.2)', 'rgba(69,50,33,0)'); c.fillRect(x0, -330, 801, 39);
    box(c, x0 - 6, -344, 812, 14, 0, vgrad(c, -344, -330, '#efaf70', '#ad6839'), INK, 3);
  } else { c.fillStyle = '#d9a066'; c.fillRect(x0 - 4, -100, 812, 100); for (let x = x0; x < x0 + 800; x += 800 / 12) box(c, x + 6, -90, 54, 100, 6, '#cf935a', '#a86a3a', 3); box(c, x0 - 6, -112, 812, 14, 0, '#b87443', INK, 3); }
  c.lineCap = c.lineJoin = 'round';
  WINDOWS.forEach(w => { if (w.x < x0 + 800 && w.x + w.w > x0) outside(c, w); });
  if (station === 0) {
    lamp(c, 560, top, -500);
    // дверь
    box(c, 588, -452, 184, 462, 14, vgrad(c, -452, 0, '#bf7642', '#8a4f2b'));
    box(c, 604, -436, 152, 440, 8, vgrad(c, -436, -100, '#b1deea', '#d6eff1', '#ffe4b3'));
    outside(c, DOOR);
  }
  if (station === 1) {
    box(c, 835, -469, 276, 196, 12, 'rgba(117,63,29,.18)', null);
    box(c, 826, -480, 276, 196, 12, '#bc7744');
    box(c, 833, -473, 262, 182, 7, vgrad(c, -473, -291, '#384f48', '#233e38'), '#753c21', 2);
    path(c, 'M844-442H1084M844-347H1084', null, '#f7c47a', 2);
    text(c, 'QALA COFFEE · ₸', 843, -456, 16, '#ffe2a0', 'left', 700, FONT, 106);
    SIZES.forEach((size, i) => text(c, size, 975 + i * 45, -456, 18, '#ffe2a0'));
    DRINKS.forEach((drink, row) => {
      const y = -428 + row * 22;
      text(c, t(drink), 843, y, 16, '#f4f0e8', 'left', 600, FONT, 106);
      SIZES.forEach((size, i) => text(c, String(orderLine(drink, size).price), 975 + i * 45, y, 16, '#f4f0e8', 'center', 600, FONT, 40));
    });
    const base = orderLine('latte').price;
    const extras = [['oat', orderLine('latte', 'M', 1, 'oat')], ['vanilla', orderLine('latte', 'M', 1, null, 'vanilla')]];
    extras.forEach(([key, item], i) => {
      text(c, t(key), 843, -331 + i * 22, 16, '#ffe2a0', 'left');
      text(c, '+' + (item.price - base) + ' ₸', 1084, -331 + i * 22, 16, '#ffe2a0', 'right');
    });
    shelf(c, 1130, -408, 330); jar(c, 1150, -408, '#6b3a20'); jar(c, 1212, -408, '#8a5632'); jar(c, 1274, -408, '#c79056');
    for (let i = 0; i < 3; i++) {
      const x = 1336 + i * 40, h = i === 1 ? 44 : 34;
      oval(c, x + 29, -426, 9, 10, null, INK, 4);
      box(c, x, -408 - h, 28, h, 6, ['#e96f51', '#f2b63c', '#2aa79f'][i], INK, 3);
      box(c, x + 5, -403 - h, 4, h - 14, 2, 'rgba(255,255,255,.5)', null);
    }
    lamp(c, 1530, top, -470);
  }
  if (station === 2) {
    shelf(c, 1650, -420, 330); [['#e9b44c', 0], ['#7aa95c', 62], ['#d97b63', 124]].forEach(([f, x]) => jar(c, 1672 + x, -420, f));
    planter(c, 1912, -420, 1);
    lamp(c, 2110, top, -480);
    if (!owned.poster) {
      oval(c, 2270, -484, 7, 7, '#d09a52', '#965d2f', 2);
      path(c, 'M2270-484v12q0 10 8 8q6-2 5-9', null, '#87542c', 5);
      path(c, 'M2270-484v12q0 10 8 8q6-2 5-9', null, '#efb560', 2.5);
    } else {
      box(c, 2192, -556, 156, 184, 8, '#fff6df'); c.save(); rr(c, 2206, -542, 128, 128, 4); c.clip(); c.fillStyle = '#f9b17a'; c.fillRect(2206, -542, 128, 128); oval(c, 2270, -492, 26, 26, '#fff0b0', null);
      path(c, 'M2200-414l46-72 26 34 24-40 44 78z', '#4f6db0', null); path(c, 'M2200-410l30-34 34 24 36-30 40 40z', '#2d8f83', null); c.restore(); text(c, 'АЛАТАУ', 2270, -393, 19);
    }
  }
  if (station === 3) lamp(c, 2486, top, -507);
  if (owned.garland) {
    const colors = ['#ffd257', '#ff8f6b', '#6fd6c8', '#ffb3c7'];
    for (let s = 0; s < 4; s++) {
      const gx = x0 + s * 200, anchor = -610;
      c.beginPath(); c.moveTo(gx, anchor); c.quadraticCurveTo(gx + 100, anchor + 52, gx + 200, anchor); line(c, INK, 3);
      for (let i = 1; i < 6; i++) {
        const k = i / 6, x = gx + 200 * k, y = anchor + 104 * k * (1 - k) + 12;
        oval(c, x, y, 22, 24, 'rgba(255,230,140,.32)', null);
        oval(c, x, y, 9, 12, colors[(i + s) % 4], INK, 2.5);
        oval(c, x - 3, y - 3, 2, 4, '#fff8d1', null);
      }
    }
  }
}

function planter(c, x, y, scale) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  shadow(c, 3, 0, 34);
  for (const [a, length] of [[-0.8, 44], [0.14, 65], [0.78, 48], [-0.28, 39], [0.42, 31]]) {
    c.save(); c.translate(0, -38); c.rotate(a);
    c.scale(1, length / 60);
    path(c, 'M0 0Q-30-33 0-60Q30-36 0 0Z', a < 0 ? '#529665' : '#80ba66', INK, 3.5);
    path(c, 'M0-2Q-3-26 1-43', null, '#366c4f', 2.5);
    c.restore();
  }
  path(c, 'M-29-39H29L23-4Q22 0 18 0H-18Q-22 0-23-4Z', hgrad(c, -29, 29, '#ef8c5b', '#eb7550', '#b14d37'), INK, 3.5);
  box(c, -33, -46, 66, 11, 4, '#ffc178', INK, 3.5);
  path(c, 'M-15-27L-12-11M-4-27V-22', null, '#ffb989', 4);
  c.restore();
}

// Торт под стеклянным колпаком на краю прилавка.
function cakeStand(c, x, y) {
  c.save(); c.translate(x, y);
  shadow(c, 5, 1, 80);
  path(c, 'M-13-33H13Q9-14 33-7Q42 0 30 0H-30Q-42 0-33-7Q-9-14-13-33Z', '#fff3db', INK, 3);
  box(c, -73, -38, 146, 13, 6, '#f4d2a0', INK, 3);
  oval(c, 0, -38, 72, 8, '#fff7dc', INK, 3);
  box(c, -49, -79, 98, 42, 6, '#883f2d', INK, 3);
  c.fillStyle = '#ffca88'; c.fillRect(-47, -59, 94, 7);
  path(c, 'M-49-82H49V-66q-9 5-16 0q-8-5-10 5q-3 9-11 3q-8-10-19-6q-9 3-12-4q-7-5-14 4q-8 5-16-2Z', '#fff4de', INK, 2.5);
  oval(c, 0, -82, 49, 8, '#fff9e9', INK, 2.5);
  for (const a of [-23, 0, 23]) {
    oval(c, a, -89, 8, 8, '#d94b40', '#772d24', 2);
    oval(c, a - 2, -91, 2, 2, '#fff0bb', null);
    oval(c, a + 4, -97, 6, 3, '#519263', '#38664b', 1, -0.55);
  }
  oval(c, 0, -133, 10, 9, '#efaa56', INK, 3);
  path(c, 'M-67-40V-60Q-67-125 0-125Q67-125 67-60V-40Q0-32-67-40Z', hgrad(c, -67, 67, 'rgba(213,247,252,.38)', 'rgba(255,255,255,.05)', 'rgba(187,242,246,.25)'), INK, 3.5);
  path(c, 'M-54-62Q-54-92-34-103M-24-108l6-2', null, 'rgba(255,255,255,.85)', 6);
  path(c, 'M55-76v20', null, 'rgba(255,255,255,.7)', 3);
  c.restore();
}

/* Слой 2: стойка и неподвижное оборудование. */
export function counter(c, station, bottom, owned) {
  const x0 = station * 800;
  c.fillStyle = vgrad(c, 0, 160, '#cd8955', '#e2a56a', '#edb97f'); c.fillRect(x0 - 4, 0, 812, 160);
  c.fillStyle = 'rgba(255,240,205,.5)'; c.fillRect(x0 - 4, 0, 812, 7);
  for (const y of [50, 106]) {
    c.fillStyle = 'rgba(126,62,20,.16)'; c.fillRect(x0 - 4, y, 812, 2);
    c.fillStyle = 'rgba(255,233,164,.29)'; c.fillRect(x0 - 4, y + 2, 812, 2);
  }
  if (station === 0 || station === 3) {
    const w = WINDOWS[station === 0 ? 0 : 1], n = station === 0 ? 2 : 3, span = w.w / n;
    c.save(); c.transform(1, 0, -0.51, 1, w.x, 0);
    c.fillStyle = vgrad(c, 0, 160, 'rgba(255,240,170,.36)', 'rgba(255,226,156,.08)');
    for (let i = 0; i < n; i++) c.fillRect(i * span + 8, 0, span - 16, 160);
    c.restore();
  }
  c.strokeStyle = 'rgba(140,80,40,.21)'; c.lineWidth = 2.5;
  [[24, 60, 230], [60, 380, 700], [98, 120, 420], [126, 500, 780], [36, 520, 660]].forEach(([y, a, b]) => { c.beginPath(); c.moveTo(x0 + a, y); c.bezierCurveTo(x0 + a + 60, y - 6, x0 + b - 60, y + 7, x0 + b, y); c.stroke(); });
  c.fillStyle = INK; c.fillRect(x0 - 4, -2, 812, 4);
  c.fillStyle = vgrad(c, 160, 190, '#b87443', '#8a4f2b'); c.fillRect(x0 - 4, 160, 812, 30); c.fillStyle = INK; c.fillRect(x0 - 4, 158, 812, 4); c.fillRect(x0 - 4, 188, 812, 4);
  c.fillStyle = '#efa666'; c.fillRect(x0 - 4, 162, 812, 4);
  c.fillStyle = '#7e432a'; c.fillRect(x0 - 4, 183, 812, 3);
  for (let x = x0; x <= x0 + 800; x += 100) { plank(c, x, 192, 100, bottom - 192, (x / 100) % 2 ? '#a9683a' : '#b17042', '#7d4726'); c.fillStyle = 'rgba(60,25,10,.35)'; c.fillRect(x, 192, 3, bottom - 192); }
  c.fillStyle = vgrad(c, 192, 240, 'rgba(50,20,8,.4)', 'rgba(50,20,8,0)'); c.fillRect(x0 - 4, 192, 812, 48);
  c.lineCap = c.lineJoin = 'round';
  if (station === 0) {
    // касса и принтер
    const [tx, ty] = TICKET;
    shadow(c, 196, 66, 114);
    box(c, 112, 51, 156, 17, 6, '#354450', INK, 3);
    box(c, 96, -58, 188, 120, 18, vgrad(c, -58, 62, '#43c9bb', '#20a296', '#157872'));
    box(c, tx - 65, ty - 12, 130, 27, 8, '#68d4c6', INK, 3.5);
    box(c, tx - 54, ty - 5, 108, 11, 4, '#213635', INK, 2);
    box(c, 112, -39, 106, 40, 8, vgrad(c, -39, 1, '#103538', '#275355'), INK, 3);
    text(c, 'qala', 165, -21, 25, '#a5f5cc');
    path(c, 'M117-30q0-4 6-4h38M104 9h172', null, 'rgba(221,255,246,.44)', 2.5);
    for (let i = 0; i < 6; i++) box(c, 227 + i % 3 * 15, i < 3 ? -35 : -17, 11, 14, 3, i === 5 ? '#ffd257' : '#d8f3e6', '#214441', 2);
    box(c, 117, 18, 146, 30, 7, '#116e6a', INK, 3);
    box(c, 168, 30, 44, 9, 4, '#104b49', null);
    box(c, 168, 26, 44, 9, 4, '#ffc35c', INK, 2);
    oval(c, 245, 33, 4, 4, '#bcd5d0', INK, 2);
    planter(c, 57, 48, 0.88);
    cakeStand(c, 695, 54);
    if (owned.cat) cat(c, 545, 118);
  }
  if (station === 1) machine(c, owned);
  if (station === 2) milkBar(c);
  if (station === 3) {
    // Салфетница у выдачи.
    shadow(c, 3109, 61, 65);
    path(c, 'M3057 12L3065-53 3095-48 3115-71 3152-49 3150 12Z', '#fffcf2', INK, 3);
    path(c, 'M3066-52L3148-35 3103 9Z', '#ffefd8', '#b78963', 2);
    path(c, 'M3059-28L3149-40 3142 14H3060Z', '#fff7ea', INK, 2.5);
    box(c, 3047, -15, 115, 73, 12, vgrad(c, -15, 58, '#efad62', '#b96336'), INK, 3.5);
    box(c, 3057, -6, 95, 6, 3, '#ffd597', null);
    text(c, 'qala', 3104, 23, 25, '#fff1ca');
  }
  if (station === 1 || station === 3) binArt(c, station === 1 ? BIN[0] : BIN[1]);
}
export const BIN = [1530, 2490];
function binArt(c, x) {
  shadow(c, x, 140, 46); path(c, `M${x - 38} 62h76l-8 78h-60z`, hgrad(c, x - 38, x + 38, '#71808d', '#c4d1d4', '#84949c', '#5d6f7d'));
  oval(c, x, 62, 42, 13, '#b8c6ca'); oval(c, x, 62, 36, 8, '#33404b', '#526775', 2);
  box(c, x - 32, 90, 64, 29, 6, '#435564', INK, 2);
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 24, 80); c.lineTo(x - 23, 85); c.moveTo(x - 20, 124); c.lineTo(x - 19, 133); c.stroke();
  text(c, t('bin'), x, 105, 17, '#fff', 'center', 700, FONT, 58);
}
function cat(c, x, y) {
  shadow(c, x, y, 80); path(c, `M${x + 58} ${y - 10}q46-6 30-40q-8-14 6-20`, null, INK, 19); path(c, `M${x + 58} ${y - 10}q46-6 30-40q-8-14 6-20`, null, '#e8914a', 12);
  oval(c, x + 4, y - 32, 72, 36, '#f0a25a'); path(c, `M${x - 74} ${y - 52}l-4-36 24 14 24-2 22-14-2 38z`, '#f0a25a'); oval(c, x - 42, y - 48, 36, 30, '#f0a25a'); c.fillStyle = '#f0a25a'; c.fillRect(x - 64, y - 66, 44, 20);
  [[-56, 0], [-30, 0]].forEach(([d]) => { c.beginPath(); c.arc(x + d, y - 50, 6, 0.2, Math.PI - 0.2); line(c, INK, 3); }); oval(c, x - 43, y - 40, 4, 3, INK, null); path(c, `M${x - 49} ${y - 34}q6 5 6 0q0 5 6 0`, null, INK, 2.5);
  path(c, `M${x + 6} ${y - 66}q8 10 0 20M${x + 26} ${y - 66}q8 10 0 20M${x + 46} ${y - 60}q6 8 0 16`, null, '#c76f2c', 5);
  c.save(); c.translate(x, y);
  path(c, 'M-71-71l-2-10 11 6ZM-25-76l10-7-1 10Z', '#e36d55', null);
  path(c, 'M-47-76l4 12 5-12M-59-72l5 9 3-12M-33-75l-2 12 8-9', '#c76f2c', null);
  path(c, 'M-64-39l-19-4M-63-35l-17 3M-22-39l19-4M-23-35l17 3', null, '#744026', 2.5);
  for (const paw of [-48, -12]) {
    oval(c, paw, -10, 17, 9, '#ffd5a2', INK, 2.5);
    path(c, `M${paw - 5}-4v-5M${paw + 1}-3v-6`, null, '#b96d43', 2);
  }
  c.restore();
}

/* ================= Кофемашина ================= */
export const GROUP_X = [1180, 1292], WATER_X = 1404, PF_STAND = [[1512, 20], [1512, -28]], STACK = { S: 868, M: 958, L: 1056 };
export const SPOT = {
  spout0: [1180, 42], spout1: [1292, 42], water: [1404, 42], c0: [890, 146], c1: [1000, 146],
  m0: [2096, 128], m1: [2200, 128], syrup: [2314, 128],
};
export const STEAM = [1978, 96], REST = [1800, 142], CARTON = { regular: 1680, oat: 1768, cream: 1856 }, TRAY = [2800, 128], TICKET = [190, -66];
function machine(c, owned) {
  // Принтер наклеек над стопками стаканов.
  box(c, STACK.M - 126, -248, 252, 58, 14, vgrad(c, -248, -190, '#70dccb', '#158880'));
  box(c, STACK.M - 115, -238, 230, 6, 3, '#a6efe0', null);
  box(c, STACK.M - 107, -216, 214, 16, 6, '#263839', INK, 3);
  oval(c, STACK.M + 111, -224, 4, 4, '#ffe095', INK, 1.6);
  const steel = (x, w) => hgrad(c, x, x + w, '#8ba0aa', '#fcffff', '#cbdadc', '#8d9fa7', '#f4f9f8');
  const teal = vgrad(c, -362, -196, '#92e4d8', '#31bfb2', '#179e96', '#0f706d');
  shadow(c, 1292, 68, 194, 0.2);
  // Утопленная ниша, свет под панелью и хромированные ножки.
  box(c, 1130, -210, 324, 268, 10, vgrad(c, -210, 58, '#0d2d34', '#397672', '#16454a'));
  // Матовый рельеф гор на задней стенке.
  path(c, 'M1138-5L1188-46L1215-28L1266-80L1306-41L1340-65L1381-26L1410-44L1448-8V30H1138Z', '#27605d', '#518a80', 2);
  path(c, 'M1240-52L1266-79L1288-57L1271-63L1264-58L1259-63Z M1323-51L1340-64L1356-48L1340-54L1336-49L1331-54Z', '#58948b', null);
  path(c, 'M1138 5L1182-18L1224 0L1287-35L1355 3L1390-16L1448 9V32H1138Z', '#1d5254', null);
  for (const x of [1127, 1457]) {
    box(c, x - 15, -216, 30, 268, 10, hgrad(c, x - 15, x + 15, '#219487', '#60d4c5', '#198781', '#106761'));
    box(c, x - 15, 12, 30, 22, 4, steel(x - 15, 30), INK, 3);
    box(c, x - 11, -164, 4, 156, 2, '#b9f5e1', null);
    box(c, x - 14, 56, 28, 14, 5, '#364e50', INK, 3);
  }
  const gauge = x => {
    const light = c.createRadialGradient(x, -165, 5, x, -165, 102);
    light.addColorStop(0, 'rgba(255,243,182,.27)'); light.addColorStop(1, 'rgba(255,243,182,0)');
    c.fillStyle = light; c.fillRect(1144, -194, 296, 141);
    oval(c, x, -289, 40, 40, '#10645f', null);
    oval(c, x, -292, 39, 39, vgrad(c, -330, -255, '#fffef4', '#c3d4d7', '#71848d', '#f2f7f7'));
    oval(c, x, -292, 32, 32, vgrad(c, -324, -260, '#112d36', '#234448'), INK, 2.5);
    // Риски не заходят на цветную дугу прогресса.
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (0.75 + i / 8), dx = Math.cos(a), dy = Math.sin(a);
      c.beginPath(); c.moveTo(x + dx * 27, -292 + dy * 27); c.lineTo(x + dx * 30, -292 + dy * 30);
      line(c, i % 3 === 0 ? '#fff9d5' : '#aac6ca', i % 3 === 0 ? 2.4 : 1.4);
    }
    box(c, x - 24, -249, 48, 26, 13, '#115756', '#66cebd', 2);
    if (x === WATER_X) {
      path(c, `M${x}-246q7 9 7 12a7 7 0 1 1-14 0q0-3 7-12Z`, '#8adcff', null);
      oval(c, x - 3, -234, 1.3, 2.2, '#fff', null);
    } else {
      oval(c, x, -236, 10, 7, '#ffbe7b', null, 0, -0.6);
      path(c, `M${x - 7}-230c0-8 13-4 14-12`, null, '#804220', 2.5);
    }
  };
  // Рельефная передняя панель и чашки на подогреве.
  ['#fff6df', '#ec7957', '#fff6df', '#ffc259'].forEach((f, i) => {
    const x = 1192 + i * 54;
    oval(c, x + 18, -377, 9, 7, null, INK, 3);
    path(c, `M${x - 18}-366q1-21 13-21h10q12 0 13 21Z`, f, INK, 3);
    box(c, x - 9, -389, 18, 5, 2, f, INK, 2);
    path(c, `M${x - 8}-381q-3 3-3 8`, null, 'rgba(255,255,255,.75)', 3);
  });
  box(c, 1127, -368, 330, 12, 5, steel(1127, 330), INK, 3);
  box(c, 1104, -362, 376, 166, 34, teal);
  path(c, 'M1116-318Q1116-350 1147-350H1374M1390-350H1420', null, 'rgba(255,255,255,.62)', 7);
  path(c, 'M1158-342h52l-45 117h-47zM1226-342h12l-45 117h-12z', 'rgba(255,255,255,.11)', null);
  box(c, 1118, -218, 348, 20, 8, vgrad(c, -218, -198, '#fffef3', '#adc0c6', '#e3eaec'), INK, 3);
  for (const x of [1130, 1454]) oval(c, x, -208, 3.5, 3.5, '#68818b', null);
  // Решётка поддона.
  box(c, 1100, 28, 380, 34, 10, vgrad(c, 28, 62, '#f5fbfa', '#afc2c6', '#7b8b97'));
  box(c, 1108, 34, 364, 12, 6, '#526978', null);
  for (let i = 0; i < 23; i++) box(c, 1116 + i * 15.5, 33, 6, 14, 3, '#e7edeb', null);
  box(c, 1112, 51, 356, 3, 2, '#e7edeb', null);
  GROUP_X.forEach((x, i) => {
    if (i && !owned.group) {
      box(c, x - 40, -326, 80, 68, 12, '#177d76', '#0f5f5a', 3);
      for (const dx of [-30, 30]) for (const y of [-316, -268]) oval(c, x + dx, y, 3.5, 3.5, '#bfe9e4', null);
      text(c, 'qala', x, -295, 24, '#ffe3ac');
      box(c, x - 18, -278, 36, 3, 2, '#79c5bc', null);
      return;
    }
    gauge(x);
    box(c, x - 36, -198, 72, 22, 7, steel(x - 36, 72));
    box(c, x - 28, -182, 56, 9, 4, '#374950', INK, 2.5);
    box(c, x - 31, -193, 62, 3, 2, 'rgba(255,255,255,.8)', null);
  });
  gauge(WATER_X);
  box(c, WATER_X - 10, -198, 20, 49, 5, steel(WATER_X - 10, 20));
  box(c, WATER_X - 17, -198, 34, 15, 5, steel(WATER_X - 17, 34), INK, 3);
  box(c, WATER_X - 12, -161, 24, 12, 4, '#92d7f2', INK, 3);
  // Кофемолка с бункером и лотком для рожков.
  shadow(c, 1530, 38, 66);
  box(c, 1542, -108, 22, 120, 6, steel(1542, 22));
  box(c, 1480, -6, 110, 46, 10, vgrad(c, -6, 40, '#ac6f40', '#66371e'));
  box(c, 1486, 2, 97, 28, 6, '#533325', null);
  if (owned.group) {
    box(c, 1480, -18, 110, 11, 5, '#94542e', INK, 3);
    box(c, 1485, -17, 100, 3, 1, '#e9ac69', null);
  }
  path(c, 'M1492-214h76l-14 62h-48z', 'rgba(255,255,255,.6)');
  path(c, 'M1499-192q26-12 62 0l-9 38h-44z', '#59301e', null);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 4; i++) {
    c.save(); c.translate(1530 + (i - 1.5) * (14 - row), -193 + row * 10 + Math.sin(i * 4 + row) * 2);
    c.rotate(Math.sin(row * 8 + i * 2) * 0.9);
    oval(c, 0, 0, 7, 4.8, (i + row) % 2 ? '#985736' : '#764024', '#462416', 1.5);
    path(c, 'M-5 1C-2-3 2 2 5-1', null, '#e1a36b', 1.5); c.restore();
  }
  path(c, 'M1502-207l9 39', null, 'rgba(255,255,255,.6)', 5);
  box(c, 1490, -226, 80, 14, 6, '#e96f51');
  box(c, 1502, -158, 56, 12, 4, '#455b5d', INK, 3);
  box(c, 1498, -148, 64, 74, 12, vgrad(c, -148, -74, '#73d8cb', '#179e96', '#106461'));
  path(c, 'M1508-74h29l-14 24h-22z', steel(1501, 32), INK, 3);
  box(c, 1498, -56, 27, 9, 3, '#516776', INK, 3);
  box(c, 1514, -91, 32, 4, 2, '#125953', null);
  text(c, 'qala', 1530, -114, 20, '#fff');
}
/* Кнопка и шкала над носиком: видно прогресс даже из другого конца стойки. */
export function dial(c, x, y, value, target, on, time, color) {
  const a0 = Math.PI * 0.75, span = Math.PI * 1.5;
  c.lineCap = 'round'; c.beginPath(); c.arc(x, y, 21, a0, a0 + span); line(c, 'rgba(255,255,255,.2)', 7);
  const near = value >= target - 0.07, over = value > target + 0.07;
  const signal = over ? '#ff6b57' : near ? '#ffd257' : color;
  if (value > 0.005) {
    const a = a0 + span * Math.min(1, value);
    c.beginPath(); c.arc(x, y, 21, a0, a); line(c, signal, 7);
    oval(c, x + Math.cos(a) * 21, y + Math.sin(a) * 21, 2.5, 2.5, '#fff', null);
  }
  const ta = a0 + span * target; c.beginPath(); c.moveTo(x + Math.cos(ta) * 14, y + Math.sin(ta) * 14); c.lineTo(x + Math.cos(ta) * 29, y + Math.sin(ta) * 29); line(c, '#fff', 4);
  oval(c, x, y, 14, 14, on ? '#0f272d' : '#32625e', '#112e32', 2);
  if (on) { box(c, x - 7, y - 7, 14, 14, 3, near ? signal : '#ff8a70', null); }
  else { c.beginPath(); c.moveTo(x - 5, y - 9); c.lineTo(x + 10, y); c.lineTo(x - 5, y + 9); c.closePath(); fill(c, '#c6ffe5'); }
  box(c, x - 6, y + 21, 12, 4, 2, on ? signal : '#648589', null);
  if (on && near) { c.globalAlpha = 0.45 + 0.4 * Math.sin(time * 12); oval(c, x, y, 40, 40, null, signal, 7); c.globalAlpha = 1; }
}
export function sticker(c, next) {
  const x = STACK.M, y = -173;
  box(c, x - 98, y - 35, 196, 70, 6, '#fffdf4', INK, 3);
  text(c, '№ ' + next.no, x - 84, y - 13, 21, INK, 'left', 800, MONO);
  for (let i = 0; i < 12; i++) box(c, x - 19 + 4 * i, y - 20, 1 + i % 3, 13, 0, '#876450', null);
  text(c, t(next.drink), x - 84, y + 13, 19, INK, 'left', 700, FONT, 123);
  box(c, x + 48, y - 21, 40, 42, 7, '#ffe2ae', null);
  text(c, next.size, x + 68, y + 1, 27, '#b23c22', 'center', 800);
}
export function grind(c, x, y, time) {
  for (let i = 0; i < 14; i++) {
    const k = (time * 3.8 + i / 14) % 1;
    oval(c, x + Math.sin(i * 3.4) * (6 + 6 * k), -46 + (y + 36) * k * k, 2, 2.7, i % 3 ? '#71351b' : '#b6672b', null);
  }
  box(c, 1514, -91, 32, 4, 2, '#ffdc77', null);
}
export function portafilter(c, x, y, k = 1, fresh = true) {
  c.save(); c.translate(x, y); c.scale(k, k);
  // Рукоятка не задевает соседнюю корзину. Выходы совпадают с обеими струями.
  box(c, 28, -6, 22, 12, 4, '#bfc9cb', INK, 3);
  box(c, 40, -9, 34, 19, 9, vgrad(c, -9, 10, '#d18d51', '#92512a', '#572c1c'), INK, 3);
  box(c, 39, -9, 7, 19, 3, '#e3ae62', INK, 2);
  box(c, 50, -5, 17, 3, 1.5, '#f6ba79', null);
  for (const dx of [-9, 9]) box(c, dx - 5, 7, 10, 11, 3, '#98afb5', INK, 3);
  box(c, -31, -10, 62, 22, 9, hgrad(c, -31, 31, '#7995a0', '#fff', '#d3e2e4', '#91a4ae', '#e9f1f1'), INK, 3);
  box(c, -34, -14, 68, 10, 4, '#eaf4f5', INK, 3);
  oval(c, 0, -12, 28, 6.5, fresh ? '#603118' : '#647880', INK, 2.5);
  if (fresh) for (let i = 0; i < 9; i++) oval(c, i * 5 - 20, -12 + 2 * Math.sin(i * 4), 1.7, 1.1, '#bc8252', null);
  c.restore();
}

/* ================= Молочная станция ================= */
function milkBar(c) {
  shadow(c, 1770, 39, 136);
  box(c, 1636, 8, 268, 34, 10, vgrad(c, 8, 42, '#dff2ee', '#9fc7c0'));
  box(c, 1642, 14, 256, 18, 7, '#487473', null);
  box(c, 1648, 34, 242, 3, 1.5, '#e2f5e9', null);
  rr(c, 1748, 122, 104, 32, 14); fill(c, 'rgba(120,60,20,.15)');
  // Паровая колонна с дренажной решёткой и панелью шкалы.
  shadow(c, 1978, 104, 72, 0.22);
  box(c, 2010, -300, 34, 394, 12, hgrad(c, 2010, 2044, '#188e82', '#69d7c7', '#137370'));
  box(c, 2016, -126, 6, 174, 3, '#b9f5e1', null);
  box(c, 1922, 78, 120, 26, 10, vgrad(c, 78, 104, '#f5fbfa', '#afc2c6', '#7b8b97'));
  for (let i = 0; i < 7; i++) box(c, 1933 + i * 15, 85, 9, 9, 4, '#45596a', null);
  box(c, 2026, -319, 190, 232, 22, vgrad(c, -319, -87, '#fffdf6', '#f0eee5'), '#587f79', 3.5);
  box(c, 1914, -330, 130, 176, 26, vgrad(c, -330, -154, '#86e1d6', '#29b6aa', '#0f736d'));
  path(c, 'M1924-297Q1924-319 1948-319H2003', null, 'rgba(255,255,255,.55)', 7);
  box(c, 1928, -174, 102, 18, 6, vgrad(c, -174, -156, '#fff', '#9baeb4', '#d6e0df'), INK, 3);
  for (let i = 0; i < 4; i++) box(c, 2022, -265 + i * 14, 13, 5, 2.5, '#13655e', null);
  // На коврике два посадочных места для стаканов.
  box(c, 2046, 108, 206, 42, 16, '#31473f');
  for (const [x, y] of [SPOT.m0, SPOT.m1]) {
    oval(c, x, y, 43, 13, '#213d3c', '#769d88', 2);
    for (let i = -2; i <= 2; i++) box(c, x + i * 12 - 2, y - 6, 4, 12, 2, '#44655f', null);
  }
  shadow(c, 2352, 27, 39); shadow(c, 2314, 146, 62);
  box(c, 2264, 118, 100, 30, 12, vgrad(c, 118, 148, '#e9eff0', '#93a2a9'));
  oval(c, 2314, 128, 41, 8, '#657b86', '#f7faf7', 2);
}
export function syrupPump(c, press) {
  const dy = press * 16;
  c.save(); c.translate(2352, 0);
  path(c, 'M-13-150h26v15q0 9 9 16q7 6 7 18V12q0 14-13 14h-32q-13 0-13-14v-113q0-12 7-18q9-7 9-16z', 'rgba(255,245,217,.83)');
  box(c, -23, -101, 46, 121, 9, hgrad(c, -23, 23, '#e68924', '#ffd160', '#df871e'), null);
  oval(c, 0, -100, 23, 5, '#ffd770', null);
  path(c, 'M0-150V-16L8 11', null, 'rgba(139,67,13,.33)', 5);
  path(c, 'M-11-122Q-21-114-21-104V6', null, 'rgba(255,255,255,.6)', 5);
  // Ванильные стручки и орхидея на этикетке.
  box(c, -29, -77, 58, 62, 5, hgrad(c, -29, 29, '#ffe7b0', '#fff9e9', '#f9d599'), INK, 2.5);
  path(c, 'M-11-25Q9-39 16-63M-1-25Q15-45 17-55', null, '#78441e', 4);
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5;
    oval(c, -6 + Math.cos(a) * 10, -54 + Math.sin(a) * 10, 8, 5, '#fffbdb', '#bc7829', 1.7, a);
  }
  oval(c, -6, -54, 5, 5, '#ffb92c', '#bc7829', 1.5);
  box(c, -18, -168, 36, 20, 5, '#533425');
  for (let i = -2; i <= 2; i++) box(c, i * 6 - 1, -165, 2, 12, 1, '#91664a', null);
  box(c, -6, -204 + dy, 12, 35 - dy, 3, '#c9d3d7', INK, 3);
  c.translate(0, dy);
  path(c, 'M20-216H-39Q-55-216-55-202V-188H-41V-196H20Z', vgrad(c, -216, -191, '#ff9674', '#d74d34'));
  box(c, -22, -222, 48, 11, 5, '#f98360', INK, 3);
  path(c, 'M-47-202q0-7 8-7h12', null, '#ffc9a1', 3);
  c.restore();
}
export function steamWand(c, seated) {
  const y = seated ? STEAM[1] - 105 : -47;
  const tube = `M1978-160v21q0 9-5 21L1965 ${y}`;
  path(c, tube, null, INK, 16); path(c, tube, null, '#91a6b1', 10);
  path(c, tube, null, '#f4fdff', 4);
  box(c, 1964, -131, 22, 29, 7, hgrad(c, 1964, 1986, '#27383d', '#4e6569', '#283b42'), INK, 3);
  for (let i = 0; i < 3; i++) box(c, 1968, -125 + 7 * i, 14, 2, 1, '#89a0a0', null);
  box(c, 1957, y - 11, 16, 15, 4, hgrad(c, 1957, 1973, '#718692', '#f0fafb', '#6d818c'), INK, 3);
}
export function steamButton(c, on, foam, time, drink) {
  // Отметки и подписи зависят от тех же границ, что проверка рецепта.
  const x = 2070, y0 = -96, h = 214;
  const at = v => y0 - 6 - (h - 12) * v;
  box(c, x - 15, y0 - h, 30, h, 13, '#12302f');
  const zone = (key, color, ink) => {
    const [a, b] = RECIPE[key].foam, center = at((a + b) / 2), inside = foam >= a && foam <= b;
    box(c, x - 9, at(b), 18, at(a) - at(b), 4, color, null);
    if (inside) box(c, x + 20, center - 17, 116, 34, 10, color, null);
    text(c, t(key), x + 28, center, 20, inside ? '#263332' : ink, 'left', 700, FONT, 100);
  };
  if (drink === 'cream') zone('raf', '#ffb18b', '#903a1b');
  else { zone('latte', '#89cef5', '#27658e'); zone('cappuccino', '#ffd257', '#89520c'); }
  c.fillStyle = 'rgba(255,255,255,.6)';
  for (let i = 1; i < 10; i++) c.fillRect(x + 4, at(i / 10) - 1, 6, 2);
  const y = at(foam);
  box(c, x - 11, y - 3, 22, 6, 3, '#fff', INK, 1.5);
  c.beginPath(); c.moveTo(x - 24, y - 11); c.lineTo(x - 5, y); c.lineTo(x - 24, y + 11); c.closePath(); fill(c, '#fff'); line(c, INK, 3);
  const by = on ? -238 : -245;
  oval(c, 1972, -240, 48, 48, vgrad(c, -288, -192, '#fffef4', '#a9bdc0', '#e6eff0'));
  oval(c, 1972, -240, 40, 40, '#aa472b', INK, 3);
  oval(c, 1972, by, 39, on ? 36 : 38, vgrad(c, by - 38, by + 38, '#ff9d76', '#e36143', '#c5412c'), INK, 2.5);
  c.beginPath(); c.arc(1972, by, 30, 3.7, 4.9); line(c, '#ffc7a2', 4);
  text(c, t('steam'), 1972, by + 3, 25, '#fff', 'center', 800);
  if (on) { c.globalAlpha = 0.68 + 0.22 * Math.sin(time * 8); oval(c, 1972, -240, 51, 51, null, '#ffd257', 6); c.globalAlpha = 1; }
}
export function carton(c, x, y, type, k = 1) {
  const [light, dark] = { regular: ['#6bc2ed', '#216aa5'], oat: ['#efb95f', '#995810'], cream: ['#f8a5b5', '#b63961'] }[type];
  c.save(); c.translate(x, y); c.scale(k, k);
  // Складки картона и винтовая крышка на скате.
  path(c, 'M-36-96l12-28h48l12 28z', light);
  path(c, 'M-33-98l10-22 6 22zM33-98l-10-22-6 22z', dark, null);
  box(c, -25, -138, 50, 15, 4, light);
  box(c, -20, -134, 39, 3, 1.5, 'rgba(255,255,255,.6)', null);
  oval(c, 0, -107, 12, 7, '#c9d4d7', INK, 2.5);
  oval(c, 0, -112, 12, 6, '#fffef5', INK, 2.5);
  box(c, -36, -96, 72, 96, 5, hgrad(c, -36, 36, '#f9eedb', '#fffef6', '#fffaf0', '#e9d9c0'));
  path(c, 'M-34-36Q-17-44 0-38T34-40V-4Q34-2 32-2H-32Q-34-2-34-4Z', light, null);
  path(c, 'M-34-30Q-14-36 2-32T34-34V-4Q34-2 32-2H-32Q-34-2-34-4Z', dark, null);
  path(c, 'M-27-89V-42', null, '#fff', 5);
  if (type === 'oat') {
    path(c, 'M0-45v-40', null, dark, 3.5);
    for (const [a, b] of [[-8, -53], [8, -58], [-8, -66], [8, -71], [0, -81]]) oval(c, a, b, 8, 4.5, light, dark, 2, a ? a / 12 : Math.PI / 2);
  } else if (type === 'cream') {
    path(c, 'M-14-45q-13-3-5-14q-4-9 6-13q13-4 12-14q17 5 14 18q11 3 7 13q4 10-9 10Z', '#fff', dark, 3);
    path(c, 'M-18-59Q2-58 13-68M-6-50Q12-51 19-56', null, light, 3);
  } else {
    path(c, 'M-17-85H17L13-49Q0-44-13-49Z', '#d6f1ff', dark, 3);
    path(c, 'M-14-74Q-7-78 0-74T14-74L11-51Q0-48-11-51Z', '#fffef6', null);
    path(c, 'M-14-74Q-7-78 0-74T14-74', null, light, 2);
    path(c, 'M-10-68L-9-55', null, '#c7e7fa', 2.5);
  }
  const words = t(type).split(' ');
  words.forEach((word, i) => text(c, word, 0, -17 + (i - (words.length - 1) / 2) * 14, 15, '#fff', 'center', 700, FONT, 62));
  c.restore();
}
// Поворот вокруг середины корпуса. Край носика служит началом струи и вершиной контура.
const LIP = { x: 70, y: -119 }, PIVOT = -60;
export function pourPose(cup, amount, progress, back = 0) {
  const [cx, cy] = SPOT[cup.at];
  // За время возврата сначала поднимаем носик, потом ставим питчер по дуге.
  const t = back > 0 ? 1 - Math.min(1, back / 0.36) : 0, move = t * t * (3 - 2 * t);
  const tilt = lerp(0.19, 0.72 + 0.52 * (1 - Math.min(1, amount / 1.6)), progress) * (1 - move);
  const x = lerp(cx - 104 + 4 * progress, REST[0], move);
  const y = lerp(cy - CUP[cup.size].h - 24 - 9 * progress, REST[1], move) - 48 * Math.sin(move * Math.PI);
  const cos = Math.cos(tilt), sin = Math.sin(tilt);
  return {
    x, y, tilt,
    spoutX: x + LIP.x * cos - (LIP.y - PIVOT) * sin,
    spoutY: y + PIVOT + LIP.x * sin + (LIP.y - PIVOT) * cos,
  };
}
export const milkColor = p => p.coffee > 0 ? '#dfb288' : p.type === 'oat' ? '#f1dbb5' : p.type === 'cream' ? '#fff1ce' : '#fffdf6';

// У смотрового окна и горлышка одна горизонтальная поверхность, включая пену.
export function milkLevels(p, tilt) {
  const r = 26 * Math.cos(tilt) + 23 * Math.sin(tilt) + 12;
  const depth = Math.min(1, p.amt / 1.6) * 2 * r;
  const base = r - depth * 0.61;
  return { r, base, top: base - depth * p.foam * 0.36 };
}
function milkWindow(c, p, tilt, { r, base, top }) {
  const time = p.time || 0, milk = milkColor(p);
  c.save();
  rr(c, -35, -93, 70, 76, 12); fill(c, vgrad(c, -93, -17, '#253d4a', '#698894')); c.clip();
  if (p.amt > 0) {
    c.save(); c.translate(0, -55); c.rotate(-tilt);
    const wobble = p.on ? Math.sin(time * 10) * 2 : 0;
    c.fillStyle = vgrad(c, base, r, milk, milk, p.coffee > 0 ? '#bf8256' : '#dfd3bd');
    c.fillRect(-56, base, 112, r - base);
    if (p.syrup) { c.fillStyle = '#e79b23'; c.fillRect(-56, Math.max(base, r - 10), 112, 10); }
    if (base - top > 1) {
      c.fillStyle = p.coffee > 0 ? '#f9e5c5' : '#ffffff';
      c.beginPath(); c.moveTo(-56, base + 1); c.lineTo(-56, top);
      for (let i = 0; i < 8; i++) c.quadraticCurveTo(-49 + i * 14, top - 6 + wobble * (i % 2 ? 1 : -1), -42 + i * 14, top);
      c.lineTo(56, base + 1); c.fill();
      oval(c, 0, base, 50, 2.4, 'rgba(193,142,87,.18)', null);
    }
    for (let i = 0; i < (p.on ? 19 : 9); i++) {
      const a = p.on ? (time * 0.9 + i * 0.37) % 1 : (i * 0.37) % 1;
      const y = top + (p.on ? (r - top) * (1 - a) : (base - top) * a);
      const x = (i * 23 % 67) - 33 + (p.on ? 4 * Math.sin(time * 8 + i) : 0);
      if (p.on || base - top > 5) oval(c, x, y, 1.3 + i % 3, 1 + i % 3, '#ffffff96', '#b88b5e69', 1.1);
    }
    c.restore();
  }
  path(c, 'M-31-93h10v76h-10zM-17-93h3v76h-3z', '#ffffff42', null);
  for (let i = 0; i < 6; i++) box(c, 20 + i % 2 * 6, -84 + 11 * i, 16, 2.6, 1, '#2b454e96', null);
  c.restore(); rr(c, -35, -93, 70, 76, 12); line(c, '#3a3430', 3);
}
export function pitcher(c, x, y, p, tilt = 0) {
  if (!tilt && !p.lifted) shadow(c, x + 2, y, 65);
  c.save(); c.translate(x, y + PIVOT); c.rotate(tilt); c.translate(0, -PIVOT);
  c.lineJoin = c.lineCap = 'round';
  const handle = 'M-43-93Q-87-99-84-68L-80-49Q-77-29-48-28';
  path(c, handle, null, INK, 19); path(c, handle, null, '#8297a4', 12);
  path(c, 'M-47-96Q-83-100-84-76', null, '#f8ffff', 5);
  path(c, 'M-84-68L-80-50Q-78-35-63-33', null, '#dce8eb', 5);
  const tip = `${LIP.x} ${LIP.y}`;
  const body = `M-47-110Q-6-122 46-111L${tip}Q56-105 50-88L57-18Q59-6 48-3Q0 4-47-3Q-59-6-57-18Z`;
  path(c, body, hgrad(c, -57, 58, '#647b8c', '#bdd3d8', '#f8ffff', '#ccdfe0', '#9bb2bd', '#f8f5e7', '#758e9e'));
  path(c, 'M-44-100L-51-26M-40-99L-44-62', null, '#ffffffcc', 3);
  path(c, 'M-52-13Q0-5 52-13', null, '#556d79', 3);
  path(c, 'M-46-8Q-14-4 21-6', null, '#fff', 2.5);
  path(c, `M32-105L${tip}Q53-104 49-87L43-72Z`, '#788e9d', null);
  path(c, 'M38-102L43-86L51-103Z', '#f0fbff', null);
  const levels = milkLevels(p, tilt);
  milkWindow(c, p, tilt, levels);
  // Полированный край и желобок. Паровая трубка входит за передний бортик.
  path(c, `M-47-110Q-29-123 39-114L${tip}Q48-97 4-101Q-33-101-47-110Z`, '#536975', INK, 3);
  if (p.amt > 0 && p.pouring) {
    c.save();
    c.clip(new Path2D(`M-34-106Q-7-112 32-108L${tip}Q44-101 12-102Q-19-101-34-106Z`));
    c.translate(0, -55); c.rotate(-tilt);
    c.fillStyle = milkColor(p);
    c.fillRect(-100, levels.top, 200, 100);
    c.restore();
  }
  if (p.seated) path(c, 'M-13-126L-14-104', null, '#bacdd5', 9);
  path(c, 'M-44-109Q-18-99 24-104Q45-105 60-114', null, '#effaff', 3);
  c.restore();
}

/* ================= Стакан ================= */
export function cupColor(cup) {
  if (cup.water && !cup.coffee && !cup.milk) return '#8fd3f2';
  const liquid = cup.coffee + cup.water + cup.milk || 1, m = cup.milk / liquid, w = cup.water / liquid;
  const oat = cup.milkType === 'oat', cream = cup.milkType === 'cream';
  if (m > 0) return mix([84, 42, 22], cream ? [255, 233, 198] : oat ? [232, 205, 160] : [250, 236, 216], Math.min(1, 0.12 + m * 0.9));
  return mix([58, 26, 13], [140, 78, 40], w * 0.85);
}
// Узоры зависят от того, что налили, даже если в заказе другой напиток.
function foamArt(c, x, y, w, cup) {
  c.save(); c.translate(x, y); c.scale(w / 40, 0.34);
  oval(c, 0, 0, 32, 15, '#ca8753', null);
  oval(c, 0, 0, 28, 12, null, '#f2c998', 2);
  if (cup.milkType === 'cream') {
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5;
      oval(c, 12 * Math.cos(a), 7 * Math.sin(a), 7, 4, '#fff8e7', null, 0, a);
    }
    oval(c, 0, 0, 4, 4, '#ffd466', null);
  } else if (cup.foam < 0.15) {
    for (let i = 0; i < 3; i++) {
      const r = 10 - i * 2;
      for (const side of [-1, 1]) oval(c, r * side, 6 - i * 7, r, 3, '#fffaeb', null, 0, -side * 0.3);
    }
    path(c, 'M0-9V12', null, '#fffaeb', 3);
  } else {
    path(c, 'M0 12C-35-2-14-19 0-6C14-19 35-2 0 12Z', '#fffaeb', null);
  }
  c.restore();
}

export function cupArt(c, x, y, cup, o = {}) {
  const { h, w, b } = CUP[cup.size], at = l => surface(cup, y, l), half = l => lerp(b, w, l) - 3;
  const liquid = cup.coffee + cup.water + cup.milk + addedSyrup(cup), all = liquid + cup.foam;
  const waterOnly = cup.water && !cup.coffee && !cup.milk;
  const rim = y - h, top = at(all), hw = half(all), milky = cup.milk > 0, foamy = cup.foam > 0.01;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  if (o.scale) { c.translate(x, y); c.scale(o.scale, o.scale); c.translate(-x, -y); }
  if (!o.flat) shadow(c, x + 2, y, b + 11);
  const shape = new Path2D(`M${x - w} ${rim}L${x - b} ${y - 8}Q${x - b + 1} ${y} ${x - b + 9} ${y}H${x + b - 9}Q${x + b - 1} ${y} ${x + b} ${y - 8}L${x + w} ${rim}Z`);
  c.fillStyle = o.wave ? '#ffffff47' : '#fffdf2a8'; c.fill(shape);
  c.save(); c.clip(shape);
  const layer = (from, to, f) => {
    if (to - from < 0.002) return;
    c.fillStyle = f; c.fillRect(x - w, at(to), w * 2, at(from) - at(to) + 1);
  };
  if (liquid > 0) {
    const color = cupColor(cup), g = c.createLinearGradient(0, at(0), 0, at(liquid));
    const layered = cup.coffee && cup.milk > 0.03 && cup.milkType !== 'cream';
    g.addColorStop(0, layered ? '#84492a' : color);
    g.addColorStop(0.26, layered ? '#ba7441' : color);
    g.addColorStop(0.76, color); g.addColorStop(1, waterOnly ? '#caedff' : milky ? '#f1d0a0' : '#92512e');
    layer(0, liquid, g);
    if (layered) {
      // Завихрение у границы эспрессо и молока.
      const yy = at(liquid * 0.54), a = o.wave ? 7 * Math.sin(o.wave * 4) : 0;
      c.beginPath(); c.moveTo(x - w, yy + a);
      c.bezierCurveTo(x - 6, yy - 20, x + 13, yy + 21 + a, x + w, yy - 5);
      c.bezierCurveTo(x + 6, yy + 9, x - 13, yy - 8, x - w, yy + 12 + a);
      fill(c, '#fddfadd4');
    }
    if (!milky && cup.coffee > 0.03) layer(liquid - Math.min(0.045, liquid / 3), liquid, '#c37d3d');
  }
  if (cup.syrup) layer(0, Math.min(liquid, 0.07), '#e79b23');
  if (foamy) {
    layer(liquid - 0.01, all, vgrad(c, top, at(liquid), '#fffffc', cup.milkType === 'oat' ? '#f5e2be' : '#fff2d9'));
    for (let i = 0; i < 13; i++) {
      const fy = at(liquid + cup.foam * ((i * 37 % 17) / 17));
      oval(c, x - hw + 5 + (hw - 5) * i / 6, fy, 1.4 + i % 3, 1.1 + i % 3, '#fffdf8', '#c78f5466', 1);
    }
  }
  if (all > 0.02 && (cup.coffee || cup.water || cup.milk)) {
    const face = waterOnly ? '#bceaff' : foamy ? '#fffdf3' : milky ? '#fce3bd' : '#e79f52';
    oval(c, x, top, hw + 2, 6, face, waterOnly ? '#59aace' : foamy ? '#d7b992' : '#af6938', 1.4);
    if (o.wave) {
      const p = (o.wave * 2.8) % 1;
      oval(c, x, top, 5 + 24 * p, 1 + 4 * p, null, '#ffffffb3', 2);
      oval(c, x + Math.sin(o.wave * 8) * 3, top, 10, 3, waterOnly ? '#75c4eb' : milky ? '#eed0a7' : '#a86639', null);
      for (let i = 0; i < 4; i++) {
        const f = (p + i / 4) % 1;
        oval(c, x + (i % 2 ? 1 : -1) * (6 + f * 16), top - 36 * f * (1 - f), 2.5 - f, 2.8 - f, face, '#96573170', 1);
      }
    } else if (cup.foam > 0.04 && all > 0.8 && cup.coffee > 0.05) foamArt(c, x, top, hw, cup);
    else if (!milky && !waterOnly) {
      oval(c, x - 2, top, hw * 0.76, 3.6, '#a15b31', null);
      for (let i = 0; i < 6; i++) oval(c, x + hw * (i * 0.28 - 0.73), top + Math.sin(i * 3.5) * 3, 1 + i % 2, 1.2, '#ffdf91', null);
    }
  }
  c.fillStyle = hgrad(c, x - w, x + w, '#401b102e', '#ffffff03', '#ffffff0a', '#ffffff00', '#51211542');
  c.fillRect(x - w, rim, w * 2, h);
  if (o.skin) {
    const yy = y - h * 0.16;
    for (let i = -2; i < 3; i++) {
      const px = x + i * 21;
      c.beginPath(); c.moveTo(px - 9, yy + 5); c.quadraticCurveTo(px - 11, yy - 9, px, yy - 3); c.quadraticCurveTo(px + 11, yy - 9, px + 9, yy + 5); line(c, '#1fa79e', 3.5);
      oval(c, px, yy + 5, 2.4, 2.4, '#e96f51', null);
    }
  }
  path(c, `M${x - w + 8} ${rim + 10}L${x - b + 8} ${y - 16}`, null, '#ffffff99', 5);
  path(c, `M${x + w - 7} ${rim + 8}l-3 29M${x - b + 4} ${y - 7}q${b - 4} 4 ${2 * b - 8} 0`, null, '#ffffff8f', 2.5);
  c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(shape);
  const lip = vgrad(c, rim - 5, rim + 6, '#fff', '#fffdf7', '#dfceae');
  box(c, x - w - 4, rim - 5, w * 2 + 8, 11, 6, lip, INK, 3.5);
  if (o.label) {
    const lw = b * 2 + 1, ly = at(0.55), left = x - lw / 2;
    box(c, left, ly - 13, lw, 26, 5, '#fffdf4', INK, 2.3);
    const size = o.label.drink && o.label.size;
    text(c, String(o.label.no), size ? x - 11 : x, ly + 0.5, 19, INK, 'center', 800, MONO, lw - 27);
    if (size) {
      box(c, x + lw / 2 - 23, ly - 10, 20, 20, 4, '#ffe3af', null);
      text(c, size, x + lw / 2 - 13, ly, 16, '#a23520', 'center', 800);
    }
  }
  if (o.mark) {
    const my = at(o.mark), mw = half(o.mark) + 3; c.fillStyle = o.near ? 'rgba(255,210,87,.6)' : 'rgba(42,167,159,.3)'; c.fillRect(x - mw, at(o.mark + 0.04), mw * 2, at(o.mark - 0.04) - at(o.mark + 0.04));
    c.setLineDash([8, 6]); c.beginPath(); c.moveTo(x - mw, my); c.lineTo(x + mw, my); line(c, '#e2422b', 4); c.setLineDash([]);
    c.beginPath(); c.moveTo(x + mw + 4, my); c.lineTo(x + mw + 18, my - 9); c.lineTo(x + mw + 18, my + 9); c.closePath(); fill(c, '#e2422b'); line(c, '#fff', 2);
  }
  c.restore();
}
export const surface = (cup, y, lvl) => y - 5 - (CUP[cup.size].h - 12) * lvl;
export function stack(c, x, y, size, skin) {
  const { h, w, b } = CUP[size], top = y - 39, base = top - h * 0.68, center = (base + top) / 2;
  shadow(c, x, y + 4, w + 4);
  const paper = hgrad(c, -w, w, '#f2dfbe', '#fffef6', '#fffaf1', '#e1cbae');
  const rim = vgrad(c, -5, 4, '#fffef6', '#f6edd9', '#dcc2a2');
  for (let i = 0; i < 4; i++) {
    c.save(); c.translate(x, y - i * 13);
    if (i < 3) box(c, -w + 4, -17, 2 * w - 8, 16, 2, '#c4a07c', null);
    else {
      path(c, `M${-b} ${base - top}L${-w + 2} 0H${w - 2}L${b} ${base - top}Z`, paper, INK, 3.5);
      if (skin) {
        box(c, -b, -17, b * 2, 5, 2, '#1fa79e', null);
        for (let j = -2; j <= 2; j++) oval(c, j * 11, -14, 2, 2, '#ffdd9a', null);
      }
    }
    box(c, -w - 1, -5, 2 * w + 2, 9, 5, rim, INK, 2.5);
    c.restore();
  }
  oval(c, x, base, b, 5, '#fff8e6', INK, 3);
  oval(c, x, base, b - 6, 2.3, '#dec9aa', null);
  oval(c, x + 1, center + 3, 23, 23, 'rgba(106,54,22,.18)', null);
  oval(c, x, center, 22, 22, vgrad(c, center - 22, center + 22, '#fa8461', '#c64528'), INK, 3);
  text(c, size, x, center + 1, 27, '#fff', 'center', 800);
}
const IDEAL = {
  americano: { coffee: SHOT, water: FULL - SHOT, milk: 0, foam: 0, syrup: 0 }, cappuccino: { coffee: 0.3, water: 0, milk: 0.35, foam: 0.25, syrup: 0, milkType: 'regular' },
  latte: { coffee: 0.24, water: 0, milk: 0.58, foam: 0.08, syrup: 0, milkType: 'regular' }, raf: { coffee: 0.16, water: 0, milk: 0.56, foam: 0.18, syrup: 1, milkType: 'cream' },
};
export const ideal = (drink, size = 'M') => ({ size, ...IDEAL[drink] });

/* ================= Поднос, чек, табло, эффекты ================= */
export function tray(c, x, y, no, lifted) {
  if (!lifted) oval(c, x + 4, y + 19, 195, 13, 'rgba(81,33,16,.25)', null);
  box(c, x - 200, y - 6, 400, 26, 13, vgrad(c, y - 6, y + 20, '#d58449', '#a5532c'));
  oval(c, x, y - 4, 190, 16, '#f9ca85', INK, 3.5);
  oval(c, x, y - 4, 166, 11, '#cf874c', '#8e4b30', 2);
  oval(c, x, y - 2, 153, 8, '#edb472', null);
  for (const d of [-1, 1]) {
    box(c, x + d * 183 - 18, y - 8, 36, 16, 8, '#874b2e', INK, 3);
    box(c, x + d * 183 - 12, y - 4, 24, 4, 2, '#cd8652', null);
  }
  if (no) {
    box(c, x - 58, y + 4, 116, 32, 8, '#fff8e5', INK, 3.5);
    for (const d of [-1, 1]) oval(c, x + d * 48, y + 19, 3, 3, '#ce9656', '#754729', 1.5);
    text(c, '№ ' + no, x, y + 21, 25, INK, 'center', 800, MONO, 84);
  }
}
export function boardArt(c, numbers, current) {
  box(c, 2423, -454, 136, 226, 14, 'rgba(87,42,17,.2)', null);
  box(c, 2418, -462, 136, 226, 14, vgrad(c, -462, -236, '#3c5359', '#172b34'));
  box(c, 2418, -462, 136, 40, 14, vgrad(c, -462, -422, '#f58360', '#cd4a30'));
  text(c, t('ready'), 2486, -441, 21, '#fff', 'center', 800, FONT, 120);
  for (let i = 0; i < 3; i++) {
    const y = -390 + i * 56, order = numbers[i], on = order && order.id === current;
    box(c, 2427, y - 25, 118, 50, 8, on ? '#414641' : '#1d333b', on ? '#e9b651' : '#455d63', 2);
    if (order) text(c, String(order.no), 2486, y + 2, on ? 47 : 38, on ? '#ffda68' : '#b6e0db', 'center', 800, MONO, 100);
    else text(c, '···', 2486, y, 31, '#415c63');
  }
  for (const x of [2430, 2542]) oval(c, x, -245, 2.5, 2.5, '#a7b7bd', null);
  box(c, 2471, -247, 30, 4, 2, numbers.length ? '#73e6ab' : '#65747a', null);
}
export function ticketArt(c, x, y, p, no, time) {
  c.save(); c.beginPath(); c.rect(x - 60, y - 110, 120, 112); c.clip(); c.translate(0, 100 * (1 - p));
  c.beginPath(); c.moveTo(x - 42, y); c.lineTo(x - 42, y - 92); for (let i = 0; i < 6; i++) { c.lineTo(x - 35 + i * 14, y - 98); c.lineTo(x - 28 + i * 14, y - 92); } c.lineTo(x + 42, y); c.closePath(); fill(c, vgrad(c, y - 98, y, '#fff', '#fff9e9', '#f1e1c7')); line(c, INK, 3.5);
  text(c, '№ ' + no, x, y - 69, 24, INK, 'center', 800, MONO, 73);
  c.fillStyle = '#b5a180';
  for (let i = 0; i < 8; i++) c.fillRect(x - 32 + i * 8, y - 52, 5, 2);
  for (let i = 0; i < 2; i++) {
    c.fillRect(x - 30, y - 44 + i * 9, 34 - i * 9, 4); c.fillRect(x + 18, y - 44 + i * 9, 12, 4);
  }
  c.fillStyle = '#66503c';
  for (let i = 0; i < 15; i++) c.fillRect(x - 30 + i * 4, y - 23, (i * 7 % 3) + 1.5, 13);
  c.restore();
}
export function stream(c, x, y0, y1, color, w, time, endX = x) {
  if (y1 <= y0) return;
  // У края сосуда жидкость течёт наружу, у поверхности напитка — почти отвесно.
  const h = y1 - y0, r = w / 2, dx = endX - x;
  const bend = Math.sin(time * 12) * Math.min(1.8, r * 0.32);
  const ax = x + dx * 0.75 + bend, bx = endX - bend, ay = y0 + h * 0.14, by = y0 + h * 0.67;
  c.save(); c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - r, y0);
  c.bezierCurveTo(ax - r, ay, bx - r * 0.6, by, endX - r * 0.72, y1);
  c.lineTo(endX + r * 0.72, y1);
  c.bezierCurveTo(bx + r * 0.6, by, ax + r, ay, x + r, y0);
  c.quadraticCurveTo(x, y0 - r, x - r, y0);
  line(c, 'rgba(83,49,32,.42)', 2.6); fill(c, color);
  c.beginPath(); c.moveTo(x - r * 0.32, y0);
  c.bezierCurveTo(ax - r * 0.32, ay, bx - r * 0.32, by, endX - r * 0.32, y1);
  line(c, '#ffffff5e', w * 0.3);
  c.setLineDash([h * 0.12, h * 0.38]); c.lineDashOffset = -(time * 2 % 1) * h;
  line(c, '#ffffff9c', w * 0.18);
  c.restore();
}
export function steamPuffs(c, x, y, time, k = 1, n = 3) {
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const p = (time * 0.46 + i / n) % 1, a = time * 2.4 + i * 5;
    const xx = x + ((i - (n - 1) / 2) * 17 + 9 * Math.sin(a) * p) * k, yy = y - p * 50 * k;
    c.globalAlpha *= Math.sin(p * Math.PI);
    c.beginPath(); c.moveTo(xx, yy);
    c.bezierCurveTo(xx - 22 * k, yy - 16 * k, xx + 19 * k, yy - 24 * k, xx + 6 * Math.cos(a) * k, yy - 43 * k);
    line(c, 'rgba(255,251,232,.23)', (10 + p * 6) * k);
    line(c, 'rgba(255,255,255,.63)', (5 - p * 2) * k);
    c.globalAlpha = 1;
  }
  c.restore();
}
