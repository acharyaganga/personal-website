// Private API behind /family. Runs on Cloudflare Pages Functions.
// Needs two settings on the Pages project (see README):
//   DB               D1 database binding
//   FAMILY_PASSWORD  secret, at least 10 characters
import { MAX_BATCH, isValidData } from '../../../src/family/schema.js';

const COOKIE = 'family_session';
const SESSION_SECONDS = 90 * 24 * 60 * 60;
const MIN_PASSWORD = 10;
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_BODY = 256 * 1024;

const encoder = new TextEncoder();

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
      ...headers,
    },
  });

const fail = (status, error) => json({ error }, status);

// Keyed by the password, so changing the password signs everyone out.
const signingKey = (env) =>
  crypto.subtle.importKey(
    'raw',
    encoder.encode(`family-session:${env.FAMILY_PASSWORD}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );

const toHex = (buffer) =>
  [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');

const fromHex = (hex) => new Uint8Array(hex.match(/../g).map((h) => parseInt(h, 16)));

async function passwordMatches(env, given) {
  // Comparing MACs through verify() keeps the comparison constant-time.
  const key = await signingKey(env);
  const expected = await crypto.subtle.sign('HMAC', key, encoder.encode(`password:${env.FAMILY_PASSWORD}`));
  return crypto.subtle.verify('HMAC', key, expected, encoder.encode(`password:${given}`));
}

async function sessionCookie(env) {
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  const mac = await crypto.subtle.sign('HMAC', await signingKey(env), encoder.encode(`session:${expires}`));
  return cookie(`${expires}.${toHex(mac)}`, SESSION_SECONDS);
}

const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/api/family; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;

async function isSignedIn(request, env) {
  const match = (request.headers.get('Cookie') || '').match(
    new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d{1,12})\\.([0-9a-f]{64})(?:;|$)`)
  );
  if (!match || Number(match[1]) * 1000 < Date.now()) return false;
  return crypto.subtle.verify('HMAC', await signingKey(env), fromHex(match[2]), encoder.encode(`session:${match[1]}`));
}

let tablesReady = false;
async function ensureTables(db) {
  if (tablesReady) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS entries (id TEXT PRIMARY KEY, list TEXT NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS login_attempts (client TEXT NOT NULL, at INTEGER NOT NULL)'),
  ]);
  tablesReady = true;
}

async function login(request, env, body) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  // One IPv6 household or attacker owns a whole /64, so count that as one client.
  const client = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
  const now = Date.now();

  // Record first, then count, so parallel guesses cannot slip under the limit.
  const [, , counted] = await env.DB.batch([
    env.DB.prepare('DELETE FROM login_attempts WHERE at < ?').bind(now - ATTEMPT_WINDOW_MS),
    env.DB.prepare('INSERT INTO login_attempts (client, at) VALUES (?, ?)').bind(client, now),
    env.DB.prepare('SELECT COUNT(*) AS n FROM login_attempts WHERE client = ?').bind(client),
  ]);
  if (counted.results[0].n > MAX_ATTEMPTS) return fail(429, 'Too many tries. Wait 15 minutes and try again.');

  if (typeof body?.password !== 'string' || !(await passwordMatches(env, body.password))) {
    return fail(401, 'That password is not right.');
  }
  await env.DB.prepare('DELETE FROM login_attempts WHERE client = ?').bind(client).run();
  return json({ ok: true }, 200, { 'Set-Cookie': await sessionCookie(env) });
}

async function listEntries(env) {
  const { results } = await env.DB.prepare('SELECT id, list, data FROM entries ORDER BY rowid').all();
  return json({ entries: results.map((r) => ({ id: r.id, list: r.list, data: JSON.parse(r.data) })) });
}

const isId = (id) => typeof id === 'string' && /^[\w-]{1,64}$/.test(id);

async function addEntries(env, body) {
  const entries = body?.entries;
  const ok =
    Array.isArray(entries) &&
    entries.length > 0 &&
    entries.length <= MAX_BATCH &&
    entries.every((e) => isId(e?.id) && isValidData(e.list, e.data) && e.data.name);
  if (!ok) return fail(400, 'Those entries could not be saved.');

  // One statement for the whole batch: D1 limits the number of queries per request.
  await env.DB.prepare(
    `INSERT OR IGNORE INTO entries (id, list, data, updated_at)
     SELECT json_extract(value, '$.id'), json_extract(value, '$.list'), json_extract(value, '$.data'), ?2
     FROM json_each(?1) ORDER BY key`
  ).bind(JSON.stringify(entries), Date.now()).run();
  return json({ ok: true }, 201);
}

async function updateEntry(env, id, body) {
  const row = await env.DB.prepare('SELECT list FROM entries WHERE id = ?').bind(id).first();
  if (!row) return fail(404, 'Someone else already deleted that entry.');
  if (!isValidData(row.list, body?.data)) return fail(400, 'That change could not be saved.');
  // Merges only the changed fields, so two people editing one entry do not undo each other.
  await env.DB.prepare('UPDATE entries SET data = json_patch(data, ?), updated_at = ? WHERE id = ?')
    .bind(JSON.stringify(body.data), Date.now(), id).run();
  return json({ ok: true });
}

async function route({ request, env, params }) {
  if (!env.DB || !env.FAMILY_PASSWORD) return fail(503, 'This page is not set up yet. The setup steps are in the README.');
  if (env.FAMILY_PASSWORD.length < MIN_PASSWORD) return fail(503, `FAMILY_PASSWORD must be at least ${MIN_PASSWORD} characters.`);

  const [resource, id, ...rest] = params.path || [];
  const { method } = request;
  if (rest.length) return fail(404, 'Not found.');

  let body;
  if (method !== 'GET') {
    const origin = request.headers.get('Origin');
    if (origin && origin !== new URL(request.url).origin) return fail(403, 'Not allowed.');
    const text = await request.text();
    if (text.length > MAX_BODY) return fail(413, 'That is too much to save at once.');
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      return fail(400, 'Bad request.');
    }
  }

  if (resource === 'logout' && !id && method === 'POST') return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0) });

  await ensureTables(env.DB);
  if (resource === 'login' && !id && method === 'POST') return login(request, env, body);

  if (!(await isSignedIn(request, env))) return fail(401, 'Please sign in.');

  if (resource === 'entries') {
    if (!id && method === 'GET') return listEntries(env);
    if (!id && method === 'POST') return addEntries(env, body);
    if (id && isId(id) && method === 'PATCH') return updateEntry(env, id, body);
    if (id && isId(id) && method === 'DELETE') {
      await env.DB.prepare('DELETE FROM entries WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
  }
  return fail(404, 'Not found.');
}

export async function onRequest(context) {
  try {
    return await route(context);
  } catch (error) {
    console.error(error);
    return fail(500, 'Something went wrong. Please try again.');
  }
}
