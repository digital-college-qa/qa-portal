/* Смена: гости, оборудование и стаканы. Всё состояние — обычные данные. Между запусками хранится только прогресс (saves.js).
   Время идёт только через tick(): пока он не вызывается, стоит вся кофейня. */
import { buildOrder, orderBase, nextOrder, newDirector, activeLimit, judge, level, syrupVolume, portions, VOLUME, FOAM_SHARE, SHOT, FULL, UNLOCK } from './orders.js?v=20';

export const STATION_W = 800, WORLD_W = 3200;
export const REGISTER_X = 400, QUEUE_STEP = 210, DOOR_X = 690, EXIT_X = 3360;
export const PICKUP_X = [2630, 2850, 3070];
export const CUP_SPOTS = ['spout0', 'spout1', 'water', 'c0', 'c1', 'm0', 'm1', 'syrup'];
const MILK_SPOTS = ['m0', 'm1', 'syrup'];
const COFFEE_RATE = 0.062, WATER_RATE = 0.115, POUR_RATE = 0.16, STEAM_RATE = 0.15;
const PITCHER = { regular: 1.6, oat: 1.6, cream: 1.25 };
export const SHOP = { group: 900, plant: 250, garland: 300, poster: 350, cups: 400, cat: 700 };

export const newProgress = () => ({ served: 0, tips: 0, earned: 0, perfect: 0, remade: 0, owned: {}, history: [], calm: true });

export const waitSeconds = o => 110 + 45 * portions(o.lines);
const emptyPitcher = () => ({ at: 'rest', amt: 0, type: null, foam: 0, coffee: 0, syrup: 0, shot: null, back: 0 });
function emptyWorld(seed) {
  return {
    t: 0, id: 1, replay: false, dir: newDirector(seed), guests: [], orders: [], cups: [], active: null,
    groups: [{ on: false }, { on: false }], water: { on: false }, steam: false, pour: false,
    pf: [{ at: 'stand', fresh: true, grind: 0 }, { at: 'stand', fresh: true, grind: 0 }],
    pitcher: emptyPitcher(), pump: 0, bus: { x: -620, to: 250, wait: 0, rider: null }, spawn: 1.7, story: null,
  };
}

export class Shift {
  constructor({ progress, world, seed = Date.now() } = {}) {
    this.p = progress || newProgress();
    this.w = world || emptyWorld(seed);
    if (!world && progress) { const d = this.w.dir; d.made = progress.served; d.lastNo = progress.history[0]?.base.no ?? 44 + Math.min(3, progress.served); }
    this.events = [];
    this.stash = null;
  }

  /* ---- вспомогательное ---- */
  emit(type, data = {}) { if (this.events.length < 60) this.events.push({ type, ...data }); }
  drain() { const e = this.events; this.events = []; return e; }
  order(id = this.w.active) { return this.w.orders.find(o => o.id === id) || null; }
  guest(id) { return this.w.guests.find(g => g.id === id) || null; }
  cup(id) { return this.w.cups.find(c => c.id === id) || null; }
  cupAt(spot) { return this.w.cups.find(c => c.at === spot) || null; }
  tray(orderId = this.w.active) { return this.w.cups.filter(c => c.at === 'tray' && c.order === orderId); }
  accepted() { return this.w.orders.filter(o => o.state === 'active').sort((a, b) => a.slot - b.slot); }
  get groupCount() { return this.p.owned.group ? 2 : 1; }
  get limit() { return this.w.replay ? 1 : activeLimit(this.p.served); }

  /* Наклейка, которая сейчас торчит из принтера у стаканов. */
  nextLabel(orderId = this.w.active) {
    const o = this.order(orderId);
    if (!o) return null;
    const cups = this.w.cups.filter(c => c.order === o.id);
    if (cups.length >= portions(o.screens.tablet.lines)) return null;
    const i = o.screens.labels.findIndex((_, n) => !cups.some(c => c.label === n));
    return i < 0 ? null : { ...o.screens.labels[i], index: i };
  }

  /* ---- время ---- */
  tick(dt) {
    const w = this.w;
    w.t += dt;
    this.moveBus(dt);
    this.moveGuests(dt);
    this.spawn(dt);
    this.brew(dt);
    this.milk(dt);
    if (!this.p.calm && !w.replay) this.wait(dt);
  }

  moveBus(dt) {
    const b = this.w.bus;
    if (b.to !== null) {
      const d = b.to - b.x, v = Math.min(900, Math.max(60, Math.abs(d) * 1.6));
      if (Math.abs(d) < 4) {
        b.x = b.to; b.to = null; b.wait = 2.4;
        if (b.x > 3800) { b.x = -620; b.wait = 50; b.rider = null; } else this.emit('bus-stop', { x: b.x });
      } else b.x += Math.sign(d) * Math.min(Math.abs(d), v * dt);
    } else if (!b.hold && (b.wait -= dt) <= 0) {
      b.to = b.x < -500 ? 250 : 3900;
      if (b.x > -500) this.emit('bus-go', { x: b.x });
    }
  }

  moveGuests(dt) {
    const w = this.w;
    let place = 0;
    for (const g of w.guests) {
      if (g.sayT > 0 && (g.sayT -= dt) <= 0) g.say = null;
      if (g.state === 'queue') {
        g.tx = REGISTER_X + QUEUE_STEP * place;
        if (place === 0 && Math.abs(g.x - g.tx) < 3) {
          const o = this.order(g.order);
          if (o.state === 'new' && this.accepted().length < this.limit) {
            o.state = 'offered'; o.print = 0; this.say(g, { key: 'hello', order: o }, 9);
            this.emit('ticket', { order: o.id });
          }
          if (o.state === 'offered') o.print = Math.min(1, o.print + dt / 0.7);
        }
        place++;
      }
      const d = g.tx - g.x;
      g.walk = Math.abs(d) > 2;
      if (g.walk) { g.x += Math.sign(d) * Math.min(Math.abs(d), dt * (g.state === 'pickup' ? 620 : 380)); g.dir = Math.sign(d); }
    }
    w.guests = w.guests.filter(g => {
      const gone = g.state === 'leave' && g.x >= EXIT_X - 4;
      if (gone && g.rides) { w.bus.rider = g.key; w.bus.hold = false; w.bus.wait = 0.5; }
      return !gone;
    });
  }

  spawn(dt) {
    const w = this.w;
    if (w.replay || w.story === 'intro') return;
    const queue = w.guests.filter(g => g.state === 'queue').length;
    const max = this.p.served < 3 ? 1 : 2;
    if (queue >= max || (this.p.served < 3 && w.orders.some(o => o.state === 'active'))) return;
    if ((w.spawn -= dt) > 0) return;
    if (w.dir.made === 2) { w.story = 'intro'; this.emit('story-intro'); return; }
    this.arrive();
    w.spawn = this.p.served < 5 ? 2.5 : 4 + (w.dir.made % 3) * 2;
  }

  arrive() {
    const w = this.w;
    const busy = { guests: w.guests.map(g => g.key), numbers: w.orders.map(o => o.no) };
    const order = { ...nextOrder(w.dir, busy), id: w.id++, state: 'new', slot: -1, tries: 0, patience: 1, print: 0 };
    const g = { id: w.id++, key: order.guest, x: DOOR_X + 40, tx: DOOR_X, dir: -1, state: 'queue', mood: 'calm', order: order.id, say: null, sayT: 0, seed: w.id % 7 };
    order.guestId = g.id;
    w.orders.push(order); w.guests.push(g);
    this.emit('door', { guest: g.key });
    return order;
  }
  startStory() { this.w.story = 'on'; this.w.spawn = 0; this.w.bus.hold = false; this.arrive(); }

  say(g, line, time = 5) { g.say = line; g.sayT = time; }

  brew(dt) {
    const w = this.w;
    for (const pf of w.pf) if (!pf.fresh && pf.at === 'stand' && (pf.grind -= dt) <= 0) pf.fresh = true;
    w.groups.forEach((g, i) => {
      if (!g.on) return;
      const c = this.cupAt('spout' + i);
      if (!c) { g.on = false; return; }
      c.coffee += Math.min(1 - level(c), COFFEE_RATE * dt / VOLUME[c.size]); c.shot = c.coffee;
      if (this.full(c)) { g.on = false; this.emit('spill', { spot: 'spout' + i }); }
    });
    if (w.water.on) {
      const c = this.cupAt('water');
      if (!c) w.water.on = false;
      else { c.water += Math.min(1 - level(c), WATER_RATE * dt / VOLUME[c.size]); if (this.full(c)) { w.water.on = false; this.emit('spill', { spot: 'water' }); } }
    }
  }
  full(c) { return level(c) >= 1 - 1e-6; }

  milk(dt) {
    const w = this.w, p = w.pitcher;
    if (w.pump > 0) w.pump = Math.max(0, w.pump - dt);
    if (w.steam) {
      if (p.at !== 'steam' || p.amt <= 0) w.steam = false;
      else if ((p.foam += STEAM_RATE * dt) >= 1) { p.foam = 1; w.steam = false; this.emit('boil'); }
    }
    const over = p.at.startsWith('cup:') ? this.cup(+p.at.slice(4)) : null;
    if (w.pour) {
      if (!over || p.amt <= 0) { w.pour = false; if (over && p.amt <= 0) this.emit('empty'); }
      else {
        const v = VOLUME[over.size], d = Math.min(POUR_RATE * dt / v, p.amt / v, Math.max(0, 1 - level(over)));
        const share = d * v / p.amt, coffee = p.coffee * share / v, rest = d - coffee;
        if (rest > 0 && over.milkType && over.milkType !== p.type) over.milkType = 'mixed';
        else over.milkType = p.type;
        over.coffee += coffee; over.foam += rest * p.foam * FOAM_SHARE; over.milk += rest * (1 - p.foam * FOAM_SHARE);
        if (p.shot !== null) over.shot = p.shot;
        over.foamAt = p.foam;
        if (p.syrup && d > 0) { over.syrup = 1; over.blended = true; }
        p.coffee -= p.coffee * share; p.amt = Math.max(0, p.amt - d * v);
        const empty = p.amt < 0.02, full = level(over) >= 1 - 1e-6;
        if (empty) this.emptyPitcher(p.at);
        if (empty || full) {
          w.pour = false; w.pitcher.back = 0.4;
          if (full) this.emit('spill', { spot: over.at }); else this.emit('empty');
        }
      }
    } else if (p.back > 0 && (p.back -= dt) <= 0) { p.back = 0; if (over) p.at = 'rest'; }
    if (p.at.startsWith('cup:') && !over) p.at = 'rest';
  }
  emptyPitcher(at = 'rest') { this.w.pitcher = { ...emptyPitcher(), at }; }

  wait(dt) {
    for (const o of this.accepted()) {
      if (o.story && o.missedBus) continue;
      o.patience -= dt / waitSeconds(o);
      if (o.patience <= 0) {
        if (o.story) {
          // Гостья дождётся двух напитков даже после ухода автобуса.
          o.missedBus = true; this.w.bus.hold = false; this.w.bus.wait = 0.5;
          continue;
        }
        const g = this.guest(o.guestId);
        this.say(g, { key: 'left' }, 4); g.mood = 'sad';
        this.dismiss(o); this.emit('left', { guest: g.key });
      }
    }
  }

  /* ---- действия игрока ---- */
  accept(orderId) {
    const o = this.order(orderId);
    if (!o || o.state !== 'offered') return false;
    const used = this.accepted().map(x => x.slot);
    o.slot = [0, 1, 2].find(i => !used.includes(i));
    o.state = 'active';
    const g = this.guest(o.guestId);
    g.state = 'pickup'; g.tx = PICKUP_X[o.slot]; g.say = null;
    if (!this.order() || this.order().state !== 'active' || !this.w.cups.some(c => c.order === this.w.active)) this.w.active = o.id;
    if (o.story) { const b = this.w.bus; b.x = Math.min(b.x, 1700); if (b.x < 0) b.x = 900; b.to = 2700; b.hold = true; b.rider = null; }
    this.emit('accepted', { order: o.id });
    return true;
  }
  activate(orderId) { const o = this.order(orderId); if (o && o.state === 'active') this.w.active = o.id; }

  canDrop(held, target) {
    const w = this.w, p = w.pitcher;
    if (!held) return false;
    const spot = CUP_SPOTS.includes(target);
    if (held.k === 'new' || held.k === 'cup') {
      const c = held.k === 'cup' ? this.cup(held.id) : null;
      if (held.k === 'cup' && !c) return false;
      if (!this.order()) return !!c && target === 'bin';
      // При перетаскивании стакан ещё числится на исходном месте. Его можно вернуть туда.
      if (spot && c?.at === target) return true;
      if (spot) return !this.cupAt(target) && !(target === 'syrup' && p.at === 'syrup') && !(target === 'spout1' && this.groupCount < 2);
      if (target === 'tray') return !!c && c.at !== 'tray' && this.tray(c.order).length < 4;
      if (target === 'bin') return !!c;
      if (target === 'pitcher') return !!c && c.coffee > 0.1 && c.milk < 0.01 && c.water < 0.01 && p.type === 'cream' && p.amt > 0 && p.coffee === 0 && p.amt + c.coffee * VOLUME[c.size] <= 1.7;
      return false;
    }
    if (held.k === 'pf') return target === 'stand' ? w.pf[held.i].at !== 'stand' : /^group[01]$/.test(target) && +target[5] < this.groupCount && !w.pf.some(x => x.at === target) && w.pf[held.i].fresh;
    if (held.k === 'carton') return target === 'pitcher' && p.amt === 0;
    if (held.k === 'pitcher') {
      if (target === 'bin') return p.amt > 0;
      if (target === 'rest' || target === 'steam') return p.at !== target;
      if (target === 'syrup') return p.at !== 'syrup' && !this.cupAt('syrup') && p.type === 'cream' && p.amt > 0;
      if (target.startsWith('cup:')) {
        const c = this.cup(+target.slice(4));
        return !!c && !(c.syrup && p.syrup) && !this.full(c) && p.amt > 0 && MILK_SPOTS.includes(c.at);
      }
      return false;
    }
    if (held.k === 'tray') return target.startsWith('guest:') && this.guest(+target.slice(6))?.state === 'pickup';
    return false;
  }

  drop(held, target) {
    if (!this.canDrop(held, target)) return false;
    const w = this.w, p = w.pitcher;
    if (held.k === 'new') {
      const label = this.labelFor(held.size);
      w.cups.push({ id: w.id++, order: w.active, size: held.size, at: target, label, coffee: 0, water: 0, milk: 0, foam: 0, syrup: 0, milkType: null, shot: null, foamAt: 0 });
      this.emit('cup', { spot: target });
    } else if (held.k === 'cup') {
      const c = this.cup(held.id), from = c.at;
      if (from === target) return true;
      if (target === 'bin') { this.leave(from, c); w.cups = w.cups.filter(x => x !== c); this.p.remade++; this.emit('bin'); return true; }
      if (target === 'pitcher') {
        p.coffee += c.coffee * VOLUME[c.size]; p.amt += c.coffee * VOLUME[c.size]; p.shot = c.shot; c.coffee = 0;
        if (!MILK_SPOTS.includes(from)) { const free = MILK_SPOTS.find(s => !this.cupAt(s) && p.at !== s); if (free) { this.leave(from, c); c.at = free; } }
        this.emit('mix'); return true;
      }
      this.leave(from, c); c.at = target;
      if (target === 'tray') w.active = c.order;
      this.emit('cup', { spot: target });
    } else if (held.k === 'pf') { w.pf[held.i].at = target; this.emit(target === 'stand' ? 'cup' : 'lock', { spot: target }); }
    else if (held.k === 'carton') {
      w.steam = false; w.pour = false;
      w.pitcher = { ...emptyPitcher(), at: p.at, type: held.type, amt: PITCHER[held.type] };
      this.emit('milk');
    } else if (held.k === 'pitcher') {
      w.pour = false; w.steam = false;
      if (target === 'bin') { this.emptyPitcher(); this.emit('bin'); }
      else { p.at = target; p.back = 0; this.emit('cup', { spot: target }); }
    }
    else if (held.k === 'tray') return this.handOver(+target.slice(6));
    return true;
  }
  labelFor(size) {
    const o = this.order(), used = this.w.cups.filter(c => c.order === o.id).map(c => c.label);
    const free = o.screens.labels.map((l, i) => ({ l, i })).filter(x => !used.includes(x.i));
    return (free.find(x => x.l.size === size) || free[0])?.i ?? null;
  }
  /* Стакан убирают с места: поток останавливается, использованный рожок возвращается к кофемолке. */
  leave(from, c) {
    const w = this.w;
    if (from === 'water') w.water.on = false;
    if (from.startsWith('spout')) {
      const i = +from[5];
      if (w.groups[i].on) this.toggleGroup(i);
      const pf = w.pf.find(x => x.at === 'group' + i);
      if (pf && !pf.fresh) { pf.at = 'stand'; pf.grind = 1.4; this.emit('grind'); }
    }
    if (w.pitcher.at === 'cup:' + c.id) w.pitcher.at = 'rest';
  }

  toggleGroup(i) {
    const g = this.w.groups[i], c = this.cupAt('spout' + i), pf = this.w.pf.find(x => x.at === 'group' + i);
    if (g.on) { g.on = false; this.rate('spout' + i, c.coffee - SHOT, 0.022, 0.06); return true; }
    if (!c) return this.need('cup', 'spout' + i);
    if (!pf) return this.need('pf', 'spout' + i);
    if (this.full(c)) return this.need('full', 'spout' + i);
    g.on = true; pf.fresh = false; this.emit('pour');
    return true;
  }
  toggleWater() {
    const g = this.w.water, c = this.cupAt('water');
    if (g.on) { g.on = false; this.rate('water', level(c) - FULL, 0.025, 0.07); return true; }
    if (!c) return this.need('cup', 'water');
    if (c.coffee < 0.08) return this.need('coffeeFirst', 'water');
    if (this.full(c)) return this.need('full', 'water');
    g.on = true; this.emit('pour');
    return true;
  }
  need(what, spot) { this.emit('need', { what, spot }); return false; }
  rate(spot, d, perfect, fine) {
    const grade = Math.abs(d) <= perfect ? 'perfect' : Math.abs(d) <= fine ? 'fine' : d < 0 ? 'low' : 'high';
    this.emit('rate', { spot, grade });
  }
  holdSteam(on) {
    const w = this.w;
    if (on && w.pitcher.at !== 'steam') return this.need('pitcher', 'steam');
    if (on && w.pitcher.amt <= 0) return this.need('milk', 'steam');
    if (on && w.pitcher.foam >= 1) return this.need('boiled', 'steam');
    if (w.steam && !on) this.emit('steamed');
    w.steam = on;
    return true;
  }
  holdPour(on) {
    const w = this.w, p = w.pitcher, c = p.at.startsWith('cup:') ? this.cup(+p.at.slice(4)) : null;
    if (on && (!c || p.amt <= 0)) return false;
    if (w.pour && !on && c) {
      const d = level(c) - FULL;
      if (d > -0.12) { this.rate(c.at, d, 0.025, 0.07); p.back = 0.6; }
    }
    if (on) p.back = 0;
    w.pour = on;
    return true;
  }
  pumpSyrup() {
    const w = this.w, c = this.cupAt('syrup');
    if (w.pump > 0) return false;
    if (!c && w.pitcher.at !== 'syrup') return this.need('cup', 'syrup');
    const target = c || w.pitcher;
    if (target.syrup) return this.need('oneDose', 'syrup');
    if (c && level(c) + syrupVolume(c) > 1) return this.need('full', 'syrup');
    if (!c && (target.type !== 'cream' || !target.amt)) return this.need('creamOnly', 'syrup');
    target.syrup = 1; w.pump = 0.45; this.emit('pump', { n: 1 });
    return true;
  }


  handOver(guestId) {
    const w = this.w, o = this.order(), g = this.guest(guestId), cups = this.tray();
    if (!o || !g || g.state !== 'pickup') return false;
    if (g.order !== o.id) { this.say(g, { key: 'notMine', no: this.order(g.order).no }); g.mood = 'worried'; this.emit('not-mine'); return true; }
    if (!cups.length) { this.say(g, { key: 'emptyTray' }); return true; }
    const verdict = judge(o, cups);
    if (!verdict.ok) {
      o.tries++; g.mood = 'worried';
      this.say(g, { key: 'problem', problem: verdict.problem, order: o }, 9);
      if (o.story && w.bus.hold) { w.bus.hold = false; w.bus.wait = 1.2; o.missedBus = true; }
      this.emit('rejected', { order: o.id, verdict });
      return true;
    }
    const caught = o.story && !o.missedBus;
    g.mood = 'happy'; g.cup = cups[0].size;
    // Оставляем у уходящего гостя только данные, нужные для рисунка напитков.
    const drink = ({ size, coffee, milk, water, foam, milkType, syrup }) => ({ size, coffee, milk, water, foam, milkType, syrup });
    g.drinkCup = drink(cups[0]);
    if (cups[1]) g.secondCup = drink(cups[1]);
    this.say(g, { key: 'thanks', story: o.story, caught, order: o }, 6);
    if (caught) g.rides = true;
    let tip = 0;
    if (!w.replay) {
      const rush = this.p.calm ? 1 : 0.6 + 0.8 * o.patience;
      tip = Math.round(cups.length * (40 + 110 * verdict.quality) * rush * (o.tries ? 0.6 : 1) / 10) * 10;
      Object.assign(this.p, { tips: this.p.tips + tip, earned: this.p.earned + tip, served: this.p.served + 1 });
      if (verdict.quality > 0.97) this.p.perfect++;
      this.p.history.unshift({ base: orderBase(o), tries: o.tries, tip });
      this.p.history.length = Math.min(10, this.p.history.length);
    }
    const seen = { ...orderBase(o), id: o.id, missedBus: !!o.missedBus, screens: o.screens, total: o.total, tries: o.tries };
    this.dismiss(o);
    this.emit('served', { order: seen, tip, quality: verdict.quality, x: g.x, unlocked: w.replay ? null : Object.keys(UNLOCK).find(k => UNLOCK[k] === this.p.served) });
    return true;
  }
  /* Гость уходит, его стаканы и заказ больше не занимают память. */
  dismiss(o) {
    const w = this.w, g = this.guest(o.guestId);
    g.state = 'leave'; g.tx = EXIT_X;
    w.cups.filter(c => c.order === o.id && c.at !== 'tray').forEach(c => this.leave(c.at, c));
    w.cups = w.cups.filter(c => c.order !== o.id);
    w.orders = w.orders.filter(x => x !== o);
    w.active = this.accepted()[0]?.id ?? null;
  }

  buy(key) {
    if (this.p.owned[key] || this.p.tips < SHOP[key]) return false;
    this.p.tips -= SHOP[key]; this.p.owned[key] = true; this.emit('bought', { key });
    return true;
  }

  /* ---- повтор ---- */
  startReplay(base) {
    if (!this.w.replay) this.stash = this.w;
    const w = this.w = emptyWorld(1);
    w.replay = true; w.t = this.stash.t;
    const order = { ...buildOrder(base), id: w.id++, state: 'offered', slot: -1, tries: 0, patience: 1, print: 1 };
    const g = { id: w.id++, key: order.guest, x: 1900, tx: 1900, dir: 1, state: 'queue', mood: 'calm', order: order.id, say: null, sayT: 0, seed: 3 };
    order.guestId = g.id; w.orders.push(order); w.guests.push(g);
    if (!order.story) { w.bus.to = null; w.bus.wait = 40; }
    this.accept(order.id);
  }
  endReplay() { if (this.stash) { this.w = this.stash; this.stash = null; this.w.steam = this.w.pour = false; } }
}
