// Профили студентов: регистрация по коду группы, вход по паролю, личный API-ключ.
// Ключ подписан секретом KEY_SECRET (qk-<имя>-<вариант>-<подпись>): сервер проверяет его без обращения к базе,
// поэтому запрос с ключом стоит столько же, сколько без него. Пароль хранится только как хеш PBKDF2 с солью
// в хранилище профиля (Durable Object «acct/<имя>»). Секреты: KEY_SECRET, GROUP_CODES (через запятую), ADMIN_KEY.
// Ментор и помощник (с 18.12.2026): регистрация с ADMIN_KEY вместо кода группы → роль admin. Такой профиль при входе
// получает ещё ключ ментора qm-<имя>-<подпись> — он открывает GET /mentor/answers/<пара> (ответы по вариантам).
const NAME = /^[a-z0-9]{2,24}$/;
const KEY = /^qk-([a-z0-9]{2,24})-([1-9]|1\d|20)-([0-9a-f]{24})$/;
const MENTOR_KEY = /^qm-([a-z0-9]{2,24})-([0-9a-f]{32})$/;
// как показывать админов на сайте (логин — только латиница)
const ADMIN_TITLES = { mantor: 'Мантор', minimantor: 'мини Мантор' };
const ITERATIONS = 10000; // укладывается в 10 мс процессора на бесплатном тарифе
const LOCK_AFTER = 10, LOCK_MS = 5 * 60 * 1000;
const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

async function hmac(secret, text) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(text)));
}
function same(a, b) {
  const x = enc.encode(a), y = enc.encode(b);
  return x.length === y.length && crypto.subtle.timingSafeEqual(x, y);
}
async function hashPassword(password, saltHex) {
  const salt = Uint8Array.from(saltHex.match(/../g), h => parseInt(h, 16));
  const k = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, k, 256));
}

export async function makeKey(env, name, variant) {
  return `qk-${name}-${variant}-${(await hmac(env.KEY_SECRET, `${name}/${variant}`)).slice(0, 24)}`;
}
// Возвращает { name, variant } или null.
export async function checkKey(env, key) {
  const m = KEY.exec(String(key || '').trim());
  if (!m || !env.KEY_SECRET) return null;
  const expected = await makeKey(env, m[1], Number(m[2]));
  return same(expected, m[0]) ? { name: m[1], variant: Number(m[2]) } : null;
}

export async function makeMentorKey(env, name) {
  return `qm-${name}-${(await hmac(env.KEY_SECRET, `mentor/${name}`)).slice(0, 32)}`;
}
// Ключ ментора → имя или null. Роль проверяется по хранилищу профиля: снять роль — значит закрыть доступ.
export async function checkMentorKey(env, key) {
  const m = MENTOR_KEY.exec(String(key || '').trim());
  if (!m || !env.KEY_SECRET || !same(await makeMentorKey(env, m[1]), m[0])) return null;
  const res = await env.ACCOUNT.get(env.ACCOUNT.idFromName(`acct/${m[1]}`)).fetch(new Request('https://account/', { method: 'POST', body: JSON.stringify({ action: 'role' }) }));
  return res.status === 200 && (await res.json()).role === 'admin' ? m[1] : null;
}
async function withRole(env, out, role) {
  return role === 'admin' ? { ...out, role, title: ADMIN_TITLES[out.name] || out.name, mentorKey: await makeMentorKey(env, out.name) } : out;
}

// /account/… — вызывается из index.js; json и fail — его же помощники ответа.
export async function handleAccount(req, env, sub, { json, fail }) {
  const account = name => env.ACCOUNT.get(env.ACCOUNT.idFromName(`acct/${name}`));
  const call = async (name, body) => {
    const res = await account(name).fetch(new Request('https://account/', { method: 'POST', body: JSON.stringify(body) }));
    return { status: res.status, body: await res.json() };
  };
  if (sub === 'me' && req.method === 'GET') {
    const owner = await checkKey(env, req.headers.get('X-Api-Key'));
    return owner ? json(200, owner) : fail(401, 'API_KEY_INVALID', 'Send header X-Api-Key with your key from the profile page');
  }
  if (req.method !== 'POST') return fail(405, 'METHOD_NOT_ALLOWED', 'Use POST /account/register or POST /account/login');
  let body;
  try { body = await req.json(); } catch { return fail(400, 'INVALID_JSON', 'Body must be JSON'); }
  const name = String(body?.name || '').trim().toLowerCase();
  const password = String(body?.password || '');
  if (!NAME.test(name)) return fail(400, 'INVALID_NAME', 'Name: 2–24 small latin letters or digits, e.g. aruzhan');

  if (sub === 'register') {
    const variant = Number(body.variant);
    if (!Number.isInteger(variant) || variant < 1 || variant > 20) return fail(400, 'INVALID_VARIANT', 'Variant: a number from 1 to 20');
    if (password.length < 6 || password.length > 64) return fail(400, 'WEAK_PASSWORD', 'Password: 6–64 characters');
    const codes = String(env.GROUP_CODES || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
    const typed = String(body.group || '').trim();
    const admin = Boolean(env.ADMIN_KEY && typed && same(typed, env.ADMIN_KEY)); // ключ ментора в поле «Код группы»
    const group = admin ? 'MENTOR' : typed.toUpperCase();
    if (!admin && (!group || !codes.includes(group))) return fail(403, 'WRONG_GROUP_CODE', 'Ask the mentor for the group code');
    const role = admin ? 'admin' : 'student';
    const r = await call(name, { action: 'register', name, variant, password, group, role });
    if (r.status !== 201) return json(r.status, r.body);
    return json(201, await withRole(env, { name, variant, key: await makeKey(env, name, variant) }, role));
  }
  if (sub === 'login') {
    const r = await call(name, { action: 'login', password });
    if (r.status !== 200) return json(r.status, r.body);
    return json(200, await withRole(env, { name, variant: r.body.variant, key: await makeKey(env, name, r.body.variant) }, r.body.role));
  }
  if (sub === 'reset') { // ментор: новый пароль студенту
    if (!env.ADMIN_KEY || !same(String(req.headers.get('X-Admin-Key') || ''), env.ADMIN_KEY)) return fail(403, 'ADMIN_ONLY', 'Mentor only');
    if (password.length < 6 || password.length > 64) return fail(400, 'WEAK_PASSWORD', 'Password: 6–64 characters');
    const r = await call(name, { action: 'reset', password });
    return json(r.status, r.body);
  }
  return fail(404, 'NOT_FOUND', 'Use /account/register, /account/login or /account/me');
}

// Хранилище одного профиля.
export class Account {
  constructor(state) { this.storage = state.storage; }
  async fetch(req) {
    const out = (status, body) => new Response(JSON.stringify(body), { status });
    const err = (status, code, message) => out(status, { error: { code, message } });
    const { action, name, variant, password, group, role } = await req.json();
    const acc = await this.storage.get('account');
    const now = Date.now();
    if (action === 'register') {
      if (acc) return err(409, 'NAME_TAKEN', 'This name is taken: add a digit or the first letter of your surname, e.g. aruzhan2');
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      await this.storage.put('account', { name, variant, group, role: role === 'admin' ? 'admin' : 'student', salt, hash: await hashPassword(password, salt), fails: 0, lockUntil: 0, created: new Date(now).toISOString() });
      return out(201, { name, variant });
    }
    if (action === 'role') return out(200, { role: acc?.role || 'student' });
    if (!acc) return action === 'reset' ? err(404, 'NO_SUCH_STUDENT', 'No profile with this name') : err(401, 'WRONG_LOGIN', 'Wrong name or password');
    if (action === 'login') {
      if (acc.lockUntil > now) return err(429, 'TOO_MANY_ATTEMPTS', 'Too many wrong passwords. Wait 5 minutes or ask the mentor');
      if (!same(await hashPassword(password, acc.salt), acc.hash)) {
        acc.fails += 1;
        if (acc.fails >= LOCK_AFTER) { acc.fails = 0; acc.lockUntil = now + LOCK_MS; }
        await this.storage.put('account', acc);
        return err(401, 'WRONG_LOGIN', 'Wrong name or password');
      }
      if (acc.fails) { acc.fails = 0; await this.storage.put('account', acc); }
      return out(200, { name: acc.name, variant: acc.variant, role: acc.role || 'student' });
    }
    if (action === 'reset') {
      acc.salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      acc.hash = await hashPassword(password, acc.salt);
      acc.fails = 0; acc.lockUntil = 0;
      await this.storage.put('account', acc);
      return out(200, { name: acc.name, variant: acc.variant, reset: true });
    }
    return err(400, 'UNKNOWN_ACTION', 'Unknown action');
  }
}
