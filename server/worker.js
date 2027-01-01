// The leaderboard, on Cloudflare Workers with a D1 database (env.DB). Everything else of the site is a plain file and never comes here.
//   GET  /api/top?board=full-snow-grip   the ten best, and with the header x-player the player's own place
//        ?board=day2-2026-12-30         the same for the run of that day
//   GET  /api/ghost?id=12                the run of one of the ten
//   POST /api/score                      { key, name, run, snow, race, kind, score, rules, ghost, day } rules: RULES in src/rules/board.js, points are refused without it. day: only for the run of the day, it is saved on both boards
//   POST /api/me                         { key, name } a new name, or { key, gone: true } takes all results of the player away
//   POST /api/owner                      { owner } lists the newest, { owner, gone: id } takes everything of that player away
// Lists of points from before 2027 (upper, lap-snow) are still in the database under their old names. Since 2027-01-01 a list shows both together, by the owner's wish: the best result of each player counts, old or new. Nothing is copied or changed for that, see LIST.
// key: a random text that only the player's browser knows. OWNER_KEY: a secret of the site; without it nothing can be saved.
import { check, named, BOARDS } from './check.js'; import { dayBoard, isDayBoard, today } from '../src/rules/daily.js';
const TEN = 10, MOST = 340000, DAILY = 150, KEY = /^[0-9a-f]{32}$/; // MOST: letters of the largest message. DAILY: messages a day from one connection, phones of one company can share it
const SETUP = [`CREATE TABLE IF NOT EXISTS scores (id INTEGER PRIMARY KEY, board TEXT NOT NULL, player TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL, value REAL NOT NULL, time REAL NOT NULL, score INTEGER NOT NULL, ghost TEXT, at INTEGER NOT NULL, UNIQUE (board, player))`,
  `CREATE INDEX IF NOT EXISTS best ON scores (board, value DESC, at)`, `CREATE INDEX IF NOT EXISTS whose ON scores (player)`, `CREATE TABLE IF NOT EXISTS tries (who TEXT PRIMARY KEY, day TEXT NOT NULL, n INTEGER NOT NULL)`,
  `UPDATE scores SET value = score WHERE board IN ('lap', 'lap-snow') AND value < 0`]; // until 2026-12-30 one lap with the drift tune was ranked by time. Its points were saved too, now they count
let ready = null; const full = new Map(); // full: connections that used up their day, so they cost no more work
const say = (data, status = 200) => new Response(typeof data === 'string' ? data : JSON.stringify(data), { status, headers: { 'content-type': typeof data === 'string' ? 'text/plain' : 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } }), no = (why, status = 400) => say({ error: why }, status);
const hash = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), b => b.toString(16).padStart(2, '0')).join('');
const home = ip => ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip; // one home has many addresses of the new kind

async function body(req) { // null: not a message of the game. Other websites cannot send this type
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '') || +req.headers.get('content-length') > MOST) return null;
  const text = await req.text(); if (text.length > MOST) return null; try { const q = JSON.parse(text); return q && typeof q === 'object' && !Array.isArray(q) ? q : null; } catch { return null; }
}
async function allowed(req, env) { // counts the messages of a connection. Its address is only kept scrambled, until the next day
  const day = new Date().toISOString().slice(0, 10), who = await hash(`${day} ${env.OWNER_KEY} ${home(req.headers.get('cf-connecting-ip') || '')}`); if (full.get(who) === day) return false;
  const { n } = await env.DB.prepare('INSERT INTO tries (who, day, n) VALUES (?1, ?2, 1) ON CONFLICT (who) DO UPDATE SET n = n + 1 RETURNING n').bind(who, day).first(); if (n === 1) await env.DB.prepare('DELETE FROM tries WHERE day < ?1').bind(day).run();
  if (n > DAILY) { if (full.size > 5000) full.clear(); full.set(who, day); } return n <= DAILY;
}
const LIST = `(SELECT *, ROW_NUMBER() OVER (PARTITION BY player ORDER BY value DESC, at, id) AS nth FROM scores WHERE board IN (?1, ?2))`, was = board => board.replace(/^((?!day).*)-v2$/, '$1'); // one row for each player with nth = 1. was: the name of the list before 2027, or the same name when there was none
const mine = async (env, board, player) => { const r = await env.DB.prepare(`SELECT id, name, kind, time, score, value, at FROM ${LIST} WHERE nth = 1 AND player = ?3`).bind(board, was(board), player).first(); if (!r) return null;
  const { n } = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${LIST} WHERE nth = 1 AND (value > ?3 OR value = ?3 AND (at < ?4 OR at = ?4 AND id < ?5))`).bind(board, was(board), r.value, r.at, r.id).first(); return { place: n + 1, id: r.id, name: r.name, kind: r.kind, time: r.time, score: r.score }; };
// Only the ten best keep their run, the others need no room
const trim = (env, board) => env.DB.prepare('UPDATE scores SET ghost = NULL WHERE board = ?1 AND ghost IS NOT NULL AND id NOT IN (SELECT id FROM scores WHERE board = ?1 ORDER BY value DESC, at, id LIMIT ?2)').bind(board, TEN).run();

const DO = {
  async 'GET top'(req, env, url) {
    const board = url.searchParams.get('board'), key = req.headers.get('x-player') || ''; if (!BOARDS.has(board) && !isDayBoard(board)) return no('board'); const { results } = await env.DB.prepare(`SELECT id, name, kind, time, score, ghost IS NOT NULL AS run FROM ${LIST} WHERE nth = 1 ORDER BY value DESC, at, id LIMIT ?3`).bind(board, was(board), TEN).all();
    return say({ top: results, me: KEY.test(key) ? await mine(env, board, await hash(key)) : null });
  },
  async 'GET ghost'(req, env, url) { const id = url.searchParams.get('id') || ''; if (!/^\d{1,12}$/.test(id)) return no('id'); const r = await env.DB.prepare('SELECT ghost FROM scores WHERE id = ?1').bind(+id).first(); return r?.ghost ? say(r.ghost) : no('gone', 404); },
  async 'POST score'(req, env, url, q) {
    if (typeof q.key !== 'string' || !KEY.test(q.key)) return no('key'); const r = check(q); if (typeof r === 'string') return no(r); if (!await allowed(req, env)) return no('often', 429); const player = await hash(q.key);
    const boards = r.day ? [r.board, dayBoard(r.day)] : [r.board]; for (const board of boards) await env.DB.prepare('INSERT INTO scores (board, player, name, kind, value, time, score, ghost, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9) ON CONFLICT (board, player) DO UPDATE SET kind = excluded.kind, value = excluded.value, time = excluded.time, score = excluded.score, ghost = excluded.ghost, at = excluded.at WHERE excluded.value > scores.value').bind(board, player, r.name, r.kind, r.value, r.time, r.score, r.ghost, Date.now()).run();
    await env.DB.prepare('UPDATE scores SET name = ?1 WHERE player = ?2 AND name <> ?1').bind(r.name, player).run(); for (const board of boards) await trim(env, board);
    if (r.day) await env.DB.prepare("DELETE FROM scores WHERE board >= 'day-' AND board < 'day-' || ?1 OR board >= 'day2-' AND board < 'day2-' || ?1").bind(today(Date.now() - 7 * 864e5)).run(); /* lists of the day are kept for a week, also those from before 2027 */ return say({ me: await mine(env, boards.at(-1), player) });
  },
  async 'POST me'(req, env, url, q) {
    if (typeof q.key !== 'string' || !KEY.test(q.key)) return no('key'); const name = named(q.name); if (q.gone !== true && !name) return no('name'); if (!await allowed(req, env)) return no('often', 429); const player = await hash(q.key);
    await (q.gone === true ? env.DB.prepare('DELETE FROM scores WHERE player = ?1').bind(player) : env.DB.prepare('UPDATE scores SET name = ?1 WHERE player = ?2').bind(name, player)).run(); return say({ ok: true });
  },
  async 'POST owner'(req, env, url, q) {
    if (!await allowed(req, env)) return no('often', 429); if (typeof q.owner !== 'string' || await hash(q.owner) !== await hash(env.OWNER_KEY)) return no('owner', 403);
    if (Number.isInteger(q.gone)) await env.DB.prepare('DELETE FROM scores WHERE player = (SELECT player FROM scores WHERE id = ?1)').bind(q.gone).run();
    return say({ list: (await env.DB.prepare('SELECT id, board, name, kind, time, score, at FROM scores ORDER BY at DESC LIMIT 200').all()).results });
  },
};

export default { async fetch(req, env) {
  const url = new URL(req.url), way = `${req.method} ${url.pathname.replace(/^\/api\//, '')}`; if (!url.pathname.startsWith('/api/') || !Object.hasOwn(DO, way)) return no('not here', 404);
  if (!env.DB || typeof env.OWNER_KEY !== 'string' || env.OWNER_KEY.length < 16) return no('not set up', 503); const q = req.method === 'POST' ? await body(req) : null; if (req.method === 'POST' && !q) return no('message');
  try { ready ??= env.DB.batch(SETUP.map(s => env.DB.prepare(s))); await ready; return await DO[way](req, env, url, q); } catch (e) { ready = null; console.error(e); return no('later', 503); }
} };
