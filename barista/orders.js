/* Заказы кофейни. Чистая логика без экрана: один и тот же заказ всегда даёт один и тот же планшет, наклейки и табло.
   Случайность выбирает только то, какой заказ придёт. */

export const DRINKS = ['americano', 'cappuccino', 'latte', 'raf'];
export const SIZES = ['S', 'M', 'L'];
export const VOLUME = { S: 0.8, M: 1, L: 1.25 };
const PRICE = { americano: 900, cappuccino: 1200, latte: 1300, raf: 1500 };
const SIZE_PRICE = { S: -200, M: 0, L: 300 };

/* Рецепт: до какой отметки лить и какая нужна пена. Доли считаются от высоты стакана. */
export const SHOT = 0.3;
export const FULL = 0.9;
export const RECIPE = {
  americano: { full: FULL, foam: null },
  cappuccino: { full: FULL, foam: [0.6, 0.88] },
  latte: { full: FULL, foam: [0.2, 0.42] },
  raf: { full: FULL, foam: [0.2, 0.6] },
};
export const FOAM_SPLIT = 0.5; // ниже — латте, выше — капучино
export const FOAM_SHARE = 0.55; // какая часть взбитого молока ложится пеной

/* Что и после какого гостя появляется в кофейне. */
export const UNLOCK = { latte: 3, sizes: 5, syrup: 7, oat: 9, raf: 11, mixed: 12 };
export const activeLimit = served => served < 5 ? 1 : served < 11 ? 2 : 3;

export const line = (drink, size = 'M', qty = 1, milk = null, syrup = null) => {
  const m = drink === 'americano' ? null : drink === 'raf' ? 'cream' : (milk || 'regular');
  return { drink, size, qty, milk: m, syrup, price: PRICE[drink] + SIZE_PRICE[size] + (m === 'oat' ? 300 : 0) + (syrup ? 200 : 0) };
};
const copy = value => JSON.parse(JSON.stringify(value));
/* Все экраны и наклейки строятся из оплаченных позиций. */
export function buildOrder(base) {
  const order = {
    no: base.no, guest: base.guest, channel: base.channel || 'desk', edit: base.edit || null,
    story: base.story || null, change: base.change || null, lines: copy(base.lines),
  };
  order.total = order.lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const labels = [];
  order.lines.forEach((l, i) => { for (let n = 0; n < l.qty; n++) labels.push({ no: order.no, drink: l.drink, size: l.size, line: i }); });
  const screens = {
    tablet: { no: order.no, lines: order.lines.map(({ drink, size, qty, milk, syrup }) => ({ drink, size, qty, milk, syrup })) },
    labels, board: { no: order.no },
  };
  order.screens = screens;
  return order;
}

/* То, что нужно для точного повтора: экраны восстановятся по чеку. */
export const orderBase = o => copy({ no: o.no, guest: o.guest, channel: o.channel, story: o.story, change: o.change, lines: o.lines });

export const portions = lines => lines.reduce((n, l) => n + l.qty, 0);

/* Игрок показал значение в чеке и значение в источнике. */
export function comparePick(receipt, screen) {
  if (receipt.field !== screen.field) return 'different-fields';
  if (receipt.value === screen.value) return 'same';
  return 'other-line';
}

/* ---- Что налито в стакане ---- */
// Сироп в рафе уже входит в объём смеси из питчера.
export const syrupVolume = c => 0.02 / VOLUME[c.size];
export const addedSyrup = c => c.syrup && !c.blended ? syrupVolume(c) : 0;
export const level = c => c.coffee + c.water + c.milk + c.foam + addedSyrup(c);
export function drinkOf(c) {
  const milk = c.milk + c.foam;
  if (level(c) < 0.05) return 'empty';
  if (c.water >= 0.15 && milk >= 0.1) return 'mixed';
  if (c.coffee < 0.08) return milk > 0.1 ? 'only-milk' : c.water > 0.1 ? 'only-water' : 'empty';
  if (milk >= 0.2) {
    if (c.milkType === 'cream') return 'raf';
    return c.foam / milk >= FOAM_SPLIT * FOAM_SHARE ? 'cappuccino' : 'latte';
  }
  return c.water >= 0.2 ? 'americano' : 'espresso';
}

/* Первая разница между стаканом и строкой заказа. Порядок — от заметной к мелкой. */
export function cupProblem(c, l) {
  const got = drinkOf(c);
  if (got !== l.drink) return { field: 'drink', expected: l.drink, got };
  if (c.size !== l.size) return { field: 'size', expected: l.size, got: c.size };
  if (l.drink === 'raf') return c.syrup > 0 ? null : { field: 'raf-vanilla', expected: 'vanilla', got: null };
  if (l.milk && c.milkType !== l.milk) return { field: 'milk', expected: l.milk, got: c.milkType };
  if (!!l.syrup !== c.syrup > 0) return { field: 'syrup', expected: l.syrup, got: c.syrup > 0 ? 'vanilla' : null };
  return null;
}
const WEIGHT = { drink: 8, size: 4, milk: 2, syrup: 1, 'raf-vanilla': 1 };

/* Сравнивает поднос со строками. Для каждого стакана ищется самая похожая из ещё не закрытых порций. */
export function matchTray(cups, lines) {
  const need = [];
  lines.forEach((l, i) => { for (let n = 0; n < l.qty; n++) need.push({ line: i, l }); });
  const left = [...need], rest = [];
  cups.forEach(c => {
    const i = left.findIndex(n => !cupProblem(c, n.l));
    if (i >= 0) left.splice(i, 1); else rest.push(c);
  });
  const problems = rest.map(c => {
    let best = null;
    left.forEach((n, i) => {
      const p = cupProblem(c, n.l);
      if (p && (!best || WEIGHT[p.field] < WEIGHT[best.p.field])) best = { i, p, line: n.line };
    });
    if (!best) return { field: 'extra', cup: c.id };
    left.splice(best.i, 1);
    return { ...best.p, line: best.line, cup: c.id };
  });
  left.forEach(n => problems.push({ field: 'missing', line: n.line, expected: need.length, got: cups.length, drink: n.l.drink }));
  return problems;
}

/* Решение гостя. Сверяем поднос с оплаченным чеком. */
export function judge(order, cups) {
  const problems = matchTray(cups, order.lines);
  if (!problems.length) return { ok: true, quality: cups.reduce((s, c) => s + cupQuality(c), 0) / cups.length };
  problems.sort((a, b) => (a.field === 'missing') - (b.field === 'missing'));
  return { ok: false, problem: problems[0] };
}

/* 0…1: насколько точно остановлен кофе, долит стакан и взбита пена. */
export function cupQuality(c) {
  const near = (d, perfect, fine) => d <= perfect ? 1 : d <= fine ? 0.6 : 0.2;
  const drink = drinkOf(c), r = RECIPE[drink];
  if (!r) return 0.2;
  const marks = [near(Math.abs((c.shot ?? c.coffee) - SHOT), 0.022, 0.06), near(Math.abs(level(c) - r.full), 0.025, 0.07)];
  if (r.foam) marks.push(c.foamAt >= r.foam[0] && c.foamAt <= r.foam[1] ? 1 : 0.5);
  return marks.reduce((a, b) => a + b) / marks.length;
}

/* ---- Кто и с чем придёт ---- */
export const GUESTS = ['student', 'courier', 'aigul', 'saule', 'architect', 'runner', 'grandpa', 'musician', 'gamer'];

/* Воспроизводимый генератор: состояние — одно число, оно сохраняется вместе со сменой. */
export function random(state) {
  state.seed = (state.seed + 0x6D2B79F5) | 0;
  let t = Math.imul(state.seed ^ state.seed >>> 15, 1 | state.seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}

export const newDirector = seed => ({ seed: seed | 0, made: 0, lastNo: 44, recent: [], usual: {} });

const FIRST = [
  { no: 45, guest: 'student', channel: 'desk', lines: [line('americano')] },
  { no: 46, guest: 'aigul', channel: 'desk', lines: [line('cappuccino')] },
  { no: 47, guest: 'saule', channel: 'phone', story: '47', lines: [line('cappuccino', 'M', 2)] },
];
export const STORY_47 = FIRST[2];

export function nextOrder(d, busy = { guests: [], numbers: [] }) {
  const n = d.made++;
  if (n < FIRST.length) {
    const first = buildOrder(FIRST[n]);
    d.lastNo = first.no;
    remember(d, first);
    return first;
  }
  const roll = () => random(d), pick = list => list[Math.floor(roll() * list.length)];

  /* Час пик и передышка: восемь заказов посложнее, затем четыре простых. */
  const calm = n >= UNLOCK.mixed && (n - UNLOCK.mixed) % 12 >= 8;
  const free = GUESTS.filter(g => g !== 'saule' && !busy.guests.includes(g));
  const fresh = free.filter(g => !d.recent.slice(-3).includes(g));
  const guest = pick(fresh.length ? fresh : free);

  const drinks = ['americano', 'cappuccino'];
  if (n >= UNLOCK.latte) drinks.push('latte', 'latte');
  if (n >= UNLOCK.raf && !calm) drinks.push('raf', 'raf');
  const size = () => n >= UNLOCK.sizes ? pick(['S', 'M', 'M', 'L']) : 'M';
  const milky = drink => drink === 'cappuccino' || drink === 'latte';
  const make = drink => line(drink, size(), 1,
    milky(drink) && n >= UNLOCK.oat && !calm && roll() < 0.3 ? 'oat' : null,
    milky(drink) && n >= UNLOCK.syrup && !calm && roll() < 0.35 ? 'vanilla' : null);

  const channel = roll() < 0.5 ? 'phone' : 'desk';
  let lines, change = null;
  const was = d.usual[guest];
  if (was && n > 6 && roll() < 0.4) {
    // «Мне как обычно, только…» — меняется ровно одна просьба.
    const field = pick(['size', milky(was.drink) && n >= UNLOCK.syrup ? 'syrup' : 'size']);
    const other = pick(SIZES.filter(s => s !== was.size));
    change = { field, to: field === 'size' ? other : was.syrup ? null : 'vanilla' };
    lines = [field === 'syrup' ? line(was.drink, was.size, 1, was.milk, was.syrup ? null : 'vanilla') : line(was.drink, other, 1, was.milk, was.syrup)];
  } else {
    lines = [make(pick(drinks))];
    if (!calm && n >= UNLOCK.mixed && roll() < 0.4) {
      const second = make(pick(drinks.filter(x => x !== lines[0].drink)));
      lines.push(second);
    } else if (!calm && n >= UNLOCK.sizes && roll() < 0.25) lines[0].qty = 2;
  }

  // Двузначные талоны идут по порядку. При обороте не дублируем занятый номер.
  do { d.lastNo = d.lastNo >= 99 ? 10 : d.lastNo + 1; } while (busy.numbers.includes(d.lastNo));
  const order = buildOrder({ no: d.lastNo, guest, channel, change, lines });
  remember(d, order);
  return order;
}
function remember(d, order) {
  d.recent.push(order.guest);
  if (d.recent.length > 6) d.recent.shift();
  if (order.guest !== 'saule') d.usual[order.guest] = { ...order.lines[0], qty: 1 };
}
