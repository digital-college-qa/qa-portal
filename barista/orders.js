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
const swapped = no => Number(String(no).split('').reverse().join(''));

/* Условия, при которых экран кофейни ошибается. В обычных заказах ни одно условие не выполняется. */
const RULES = [
  { kind: 'qty', source: 'tablet', when: o => o.channel === 'phone' && o.lines.length === 1 && o.lines[0].qty > 1,
    apply: s => { s.tablet.lines[0].qty = 1; } },
  { kind: 'size', source: 'label', when: o => o.channel === 'phone' && o.lines.some(l => l.drink === 'latte' && l.size === 'L'),
    apply: s => { s.labels.forEach(l => { if (l.drink === 'latte' && l.size === 'L') l.size = 'M'; }); } },
  { kind: 'syrup', source: 'tablet', when: o => o.edit === 'syrup-removed',
    apply: s => { s.tablet.lines[0].syrup = 'vanilla'; } },
  { kind: 'milk', source: 'tablet', when: o => o.edit === 'milk-changed',
    apply: s => { s.tablet.lines[0].milk = 'regular'; } },
  { kind: 'drink', source: 'tablet', when: o => o.channel === 'phone' && o.lines.length === 2 && o.lines[0].size === o.lines[1].size,
    apply: s => { const last = s.tablet.lines[1]; s.tablet.lines[0] = { ...copy(last), qty: s.tablet.lines[0].qty }; } },
  { kind: 'board', source: 'board', when: o => o.no % 10 === 8 && o.no !== 88,
    apply: s => { s.board.no = swapped(s.board.no); } },
];
const FIELD = { qty: 'qty', size: 'size', syrup: 'syrup', milk: 'milk', drink: 'drink', board: 'no' };
export const KINDS = RULES.map(r => r.kind);

/* Строит заказ целиком. Чек верен всегда, экраны замораживаются в момент создания. */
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
  const hit = RULES.filter(r => r.when(order));
  if (hit.length > 1) throw new Error('Only one inaccuracy per order: ' + hit.map(r => r.kind));
  hit.forEach(r => r.apply(screens));
  if (hit[0]?.kind === 'drink') labels.reverse(); // первой печатается наклейка, с которой планшет согласен
  order.screens = screens;
  order.defect = null;
  if (hit.length) {
    const { kind, source } = hit[0], field = FIELD[kind];
    let at = 0, expected, actual;
    if (source === 'board') { expected = order.no; actual = screens.board.no; }
    else if (source === 'label') {
      at = order.lines.findIndex(l => l.drink === 'latte' && l.size === 'L');
      expected = 'L'; actual = 'M';
    } else { expected = order.lines[0][field]; actual = screens.tablet.lines[0][field]; }
    order.defect = { kind, source, field, line: at, expected, actual };
  }
  return order;
}

/* То, что нужно для точного повтора: экраны и неточность восстановятся сами. */
export const orderBase = o => copy({ no: o.no, guest: o.guest, channel: o.channel, edit: o.edit, story: o.story, change: o.change, lines: o.lines });

export const portions = lines => lines.reduce((n, l) => n + l.qty, 0);

/* Игрок показал значение в чеке и значение в источнике. */
export function comparePick(order, source, receipt, screen) {
  if (receipt.field !== screen.field) return 'different-fields';
  if (receipt.value === screen.value) return 'same';
  const d = order.defect;
  if (d && d.source === source && d.field === receipt.field && receipt.line === d.line &&
      receipt.value === d.expected && screen.value === d.actual) return 'found';
  return 'other-line';
}

/* ---- Что налито в стакане ---- */
export const level = c => c.coffee + c.water + c.milk + c.foam;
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

/* Решение гостя. Правда — оплаченный чек. misled: игрок точно выполнил то, что показал ошибочный экран. */
export function judge(order, cups) {
  const problems = matchTray(cups, order.lines);
  if (!problems.length) return { ok: true, quality: cups.reduce((s, c) => s + cupQuality(c), 0) / cups.length };
  problems.sort((a, b) => (a.field === 'missing') - (b.field === 'missing'));
  const d = order.defect;
  let misled = false;
  if (d?.source === 'tablet') misled = !matchTray(cups, order.screens.tablet.lines).length;
  if (d?.source === 'label') {
    const seen = order.lines.map(l => l.drink === 'latte' && l.size === 'L' ? { ...l, size: 'M' } : l);
    misled = problems[0].field === 'size' && !matchTray(cups, seen).length;
  }
  return { ok: false, problem: problems[0], misled };
}

/* 0…1: насколько точно остановлен кофе, долит стакан и взбита пена. */
export function cupQuality(c) {
  const near = (d, perfect, fine) => d <= perfect ? 1 : d <= fine ? 0.6 : 0.2;
  const drink = drinkOf(c), r = RECIPE[drink];
  if (!r) return 0.2;
  const marks = [near(Math.abs((c.shot ?? c.coffee) - SHOT), 0.022, 0.06), near(Math.abs(level(c) - r.full), 0.025, 0.07)];
  if (r.foam) marks.push(c.foamAt >= r.foam[0] && c.foamAt <= r.foam[1] ? 1 : 0.5);
  if (c.syrup > 1) marks.push(0.4);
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

export const newDirector = seed => ({ seed: seed | 0, made: 0, lastNo: 44, untilDefect: 1, lastKind: 'qty', recent: [], usual: {} });

const FIRST = [
  { no: 45, guest: 'student', channel: 'desk', lines: [line('americano')] },
  { no: 46, guest: 'aigul', channel: 'desk', lines: [line('cappuccino')] },
  { no: 47, guest: 'saule', channel: 'phone', story: '47', lines: [line('cappuccino', 'M', 2)] },
];
export const STORY_47 = FIRST[2];

/* Какие неточности можно показать с тем, что уже открыто. */
const DEFECT_FROM = { qty: 4, board: 4, size: UNLOCK.sizes, syrup: UNLOCK.syrup, milk: UNLOCK.oat, drink: UNLOCK.mixed };
export const openKinds = n => KINDS.filter(k => n >= DEFECT_FROM[k]);

export function nextOrder(d, busy = { guests: [], numbers: [] }) {
  const n = d.made++;
  if (n < FIRST.length) {
    const first = buildOrder(FIRST[n]);
    d.lastNo = first.no;
    remember(d, first);
    return first;
  }
  const roll = () => random(d), pick = list => list[Math.floor(roll() * list.length)];

  let kind = null;
  if (d.untilDefect-- <= 0) {
    const kinds = openKinds(n).filter(k => k !== d.lastKind);
    if (kinds.length) { kind = pick(kinds); d.lastKind = kind; }
    d.untilDefect = 3 + Math.floor(roll() * 3) - (d.shortNext ? 1 : 0); // в среднем одна неточность на 4–5 заказов
    d.shortNext = !d.shortNext;
  }

  /* Час пик и передышка: восемь заказов посложнее, затем четыре простых. */
  const calm = n >= UNLOCK.mixed && (n - UNLOCK.mixed) % 12 >= 8;
  const free = GUESTS.filter(g => g !== 'saule' && !busy.guests.includes(g));
  const fresh = free.filter(g => !d.recent.slice(-3).includes(g));
  let guest = pick(fresh.length ? fresh : free);

  const drinks = ['americano', 'cappuccino'];
  if (n >= UNLOCK.latte) drinks.push('latte', 'latte');
  if (n >= UNLOCK.raf && !calm) drinks.push('raf', 'raf');
  const size = () => n >= UNLOCK.sizes ? pick(['S', 'M', 'M', 'L']) : 'M';
  const milky = drink => drink === 'cappuccino' || drink === 'latte';
  const make = drink => line(drink, size(), 1,
    milky(drink) && n >= UNLOCK.oat && !calm && roll() < 0.3 ? 'oat' : null,
    milky(drink) && n >= UNLOCK.syrup && !calm && roll() < 0.35 ? 'vanilla' : null);

  let lines, channel = roll() < 0.5 ? 'phone' : 'desk', edit = null, change = null; // change — единственная новая просьба знакомого гостя
  if (kind === 'qty') { channel = 'phone'; 
    const l = make(pick(drinks));
    lines = [l.drink === 'latte' && l.size === 'L' ? line('latte', 'M', 2, l.milk, l.syrup) : { ...l, qty: 2 }];
  }
  else if (kind === 'size') { channel = 'phone'; lines = [line('latte', 'L')]; }
  else if (kind === 'syrup') { channel = 'phone'; edit = 'syrup-removed'; lines = [line(pick(['cappuccino', 'latte']), pick(['S', 'M']))]; }
  else if (kind === 'milk') {
    // Знакомый гость повторяет прошлый заказ и меняет в нём молоко.
    channel = 'phone'; edit = 'milk-changed';
    const known = free.filter(g => d.usual[g] && milky(d.usual[g].drink) && d.usual[g].milk === 'regular' && !(d.usual[g].drink === 'latte' && d.usual[g].size === 'L'));
    if (known.length) { guest = pick(known); change = { field: 'milk', to: 'oat' }; }
    const was = change ? d.usual[guest] : line('cappuccino', 'M');
    lines = [line(was.drink, was.size, 1, 'oat', was.syrup)];
  } else if (kind === 'drink') {
    channel = 'phone';
    const pair = pick([['cappuccino', 'americano'], ['latte', 'americano'], ['latte', 'cappuccino']]), s = pick(['S', 'M']);
    lines = pair.map(x => line(x, s));
  } else {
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
    channel = safeChannel(lines, channel);
  }

  const wantBoard = kind === 'board';
  let no = d.lastNo;
  const step = () => { no = no >= 99 ? 10 : no + 1; };
  const bad = () => busy.numbers.includes(no) || busy.numbers.includes(swapped(no)) || no === 88;
  step();
  if (roll() < 0.4) step(); // между заказами обслуживает и второй бариста
  while (bad() || (wantBoard ? no % 10 !== 8 : no % 10 === 8)) step();
  d.lastNo = no;

  const order = buildOrder({ no, guest, channel, edit, change, lines });
  if ((order.defect?.kind || null) !== kind) throw new Error(`Order ${no}: expected ${kind}, got ${order.defect?.kind}`);
  remember(d, order);
  return order;
}
/* Обычный заказ с телефона не должен случайно попасть под условие неточности. */
function safeChannel(lines, channel) {
  const risky = (lines.length === 1 && lines[0].qty > 1) || lines.some(l => l.drink === 'latte' && l.size === 'L') ||
    (lines.length === 2 && lines[0].size === lines[1].size);
  return risky ? 'desk' : channel;
}
function remember(d, order) {
  d.recent.push(order.guest);
  if (d.recent.length > 6) d.recent.shift();
  if (order.guest !== 'saule') d.usual[order.guest] = { ...order.lines[0], qty: 1 };
}
