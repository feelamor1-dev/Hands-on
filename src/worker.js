// Sign-up API for Hands On.
//   POST /api/signup       saves a builder and returns their number
//   GET  /api/member/:key  what a personal link shows: first name, track, number

const TRACKS = ['Software', 'Hardware', 'Art & Design', 'Marketing & Sales', 'Research'];
const HOURS = ['', '1 to 3', '4 to 6', '7 to 10', 'More than 10'];
const DEVICES = ['', 'iPhone', 'Android'];
const KEY = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// AUTOINCREMENT means a number is never given out twice, even after someone is removed.
const TABLE = `CREATE TABLE IF NOT EXISTS members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  dept TEXT NOT NULL,
  level TEXT NOT NULL,
  track TEXT NOT NULL,
  hours TEXT, build TEXT, before TEXT, link TEXT, post TEXT, device TEXT, why TEXT,
  news INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
)`;
let ready;
const setUp = db => (ready ??= db.prepare(TABLE).run().catch(e => { ready = null; throw e; }));

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const show = m => ({ first: m.name.split(/\s+/)[0].slice(0, 16), track: m.track, number: '#' + String(m.id).padStart(3, '0'), key: m.key });
const byKey = (db, key) => db.prepare('SELECT id, key, name, track FROM members WHERE key = ?').bind(key).first();

// Turns whatever was typed into one clean record, or says which field is wrong.
export function clean(d) {
  const text = (k, max) => (typeof d[k] === 'string' ? d[k].trim().slice(0, max) : '');
  const m = {
    key: text('key', 36), name: text('name', 80), phone: text('phone', 30).replace(/[\s()-]/g, '').replace(/^(\+?234|0)/, '+234'),
    email: text('email', 160).toLowerCase(), dept: text('dept', 100), level: text('level', 40), track: text('track', 40), hours: text('hours', 20),
    build: text('build', 1000), before: text('before', 1000), link: text('link', 300), post: text('post', 200), device: text('device', 20), why: text('why', 1000),
    news: d.news === true ? 1 : 0,
  };
  const bad = (field, error) => ({ field, error });
  if (!KEY.test(m.key)) return bad('', 'Refresh the page and try again.');
  if (!m.name) return bad('name', 'Tell us your name.');
  if (!/^\+234[789][01]\d{8}$/.test(m.phone)) return bad('phone', 'Enter a Nigerian number, like 0803 123 4567.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email)) return bad('email', 'Enter an email like you@example.com.');
  if (!m.dept) return bad('dept', 'Tell us your department.');
  if (!m.level) return bad('level', 'Tell us your level.');
  if (d.agree !== true) return bad('agree', 'Tick this so we can add you to the group.');
  if (!TRACKS.includes(m.track)) return bad('track', 'Pick a track to continue.');
  if (!HOURS.includes(m.hours)) m.hours = '';
  if (!DEVICES.includes(m.device)) m.device = '';
  return { member: m };
}

async function signup(req, env) {
  if (!req.headers.get('Content-Type')?.startsWith('application/json')) return json({ error: 'Send JSON.' }, 415);
  const { success } = await env.SIGNUP_LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'unknown' });
  if (!success) return json({ error: 'Lots of people are signing up right now. Try again in a minute.' }, 429);
  const raw = await req.text();
  if (raw.length > 20000) return json({ error: 'That is too long.' }, 413);
  let data; try { data = JSON.parse(raw); } catch { /* handled below */ }
  if (!data || typeof data !== 'object') return json({ error: 'Send JSON.' }, 400);
  const { member: m, field, error } = clean(data);
  if (error) return json({ field, error }, 400);

  await setUp(env.DB);
  // Same key again means the reply got lost on a bad connection, so give the same number back.
  const again = await byKey(env.DB, m.key);
  if (again) return json(show(again));
  const cols = Object.keys(m);
  try {
    const row = await env.DB.prepare(`INSERT INTO members (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')}) RETURNING id, key, name, track`).bind(...Object.values(m)).first();
    return json(show(row), 201);
  } catch (e) {
    if (!/UNIQUE/i.test(String(e))) throw e;
    const twin = await byKey(env.DB, m.key);
    if (twin) return json(show(twin));
    const field = /members\.email/.test(String(e)) ? 'email' : 'phone';
    return json({ field, error: `This ${field === 'email' ? 'email' : 'number'} has already signed up. Open the personal link you saved.` }, 409);
  }
}

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    try {
      if (pathname === '/api/signup' && req.method === 'POST') return await signup(req, env);
      const key = pathname.match(/^\/api\/member\/([^/]+)$/)?.[1];
      if (key && req.method === 'GET') {
        if (!KEY.test(key)) return json({ error: 'Not found' }, 404);
        await setUp(env.DB);
        const m = await byKey(env.DB, key);
        return m ? json(show(m)) : json({ error: 'Not found' }, 404);
      }
      if (pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
      return env.ASSETS.fetch(req);
    } catch (e) {
      console.error(e);
      return json({ error: 'Something went wrong on our side. Try again.' }, 500);
    }
  },
};
