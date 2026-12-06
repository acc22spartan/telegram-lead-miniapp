import express from 'express';
import crypto from 'crypto';
import fs from 'fs';

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '32kb' }));
app.use(express.static('public'));

const PORT = process.env.PORT || 8080;
const BOT_TOKEN = process.env.BOT_TOKEN || '';
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || '';
const LOG_FILE = process.env.LOG_FILE || 'visits.jsonl';
const MAX_AGE = 86400;
const THROTTLE_MS = 10000;

function verifyInitData(initData) {
  if (!initData || !BOT_TOKEN) return null;
  const p = new URLSearchParams(initData);
  const hash = p.get('hash');
  if (!hash) return null;
  p.delete('hash');
  const dcs = [...p.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const computed = crypto.createHmac('sha256', secret).update(dcs).digest('hex');
  const a = Buffer.from(computed), b = Buffer.from(hash);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const d = Object.fromEntries(p.entries());
  if (!d.auth_date || Date.now() / 1000 - Number(d.auth_date) > MAX_AGE) return null;
  try { return JSON.parse(d.user); } catch { return null; }
}

const esc = s => String(s ?? '').replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
const ipOf = req => (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '-';

async function tg(method, body) {
  const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return r.json();
}

const lastSeen = new Map();

app.post('/api/lead', async (req, res) => {
  const { initData = '', page = '', start_param = '', geo = null } = req.body || {};
  const user = verifyInitData(initData);
  const ip = ipOf(req);
  const ua = req.headers['user-agent'] || '-';

  fs.appendFile(LOG_FILE, JSON.stringify({
    ts: new Date().toISOString(), ip, ua, page, start_param, valid: !!user, user, geo
  }) + '\n', () => {});

  if (!BOT_TOKEN || !ADMIN_CHAT_ID) return res.json({ ok: true, valid: !!user, note: 'bot not configured' });

  if (user) {
    const k = String(user.id), now = Date.now();
    if (now - (lastSeen.get(k) || 0) < THROTTLE_MS) return res.json({ ok: true, valid: true, throttled: true });
    lastSeen.set(k, now);
  }

  const lines = [
    '<b>بازدید جدید</b>',
    `زمان: ${new Date().toISOString()}`,
    `صفحه: ${esc(page || '/')}`,
    start_param ? `start_param: ${esc(start_param)}` : null,
    '---',
    user ? `نام: ${esc(user.first_name)} ${esc(user.last_name)}` : 'کاربر: خارج از تلگرام (بدون initData)',
    user ? `یوزرنیم: ${user.username ? '@' + esc(user.username) : '-'}` : null,
    user ? `آیدی: <code>${user.id}</code>` : null,
    user ? `پرمیوم: ${user.is_premium ? 'بله' : 'خیر'}` : null,
    user ? `زبان: ${esc(user.language_code)}` : null,
    `IP: <code>${esc(ip)}</code>`,
    `UA: ${esc(ua).slice(0, 200)}`,
    geo ? `موقعیت: <a href="https://maps.google.com/?q=${geo.lat},${geo.lng}">${geo.lat}, ${geo.lng}</a> (دقت ${Math.round(geo.acc || 0)}m)` : null
  ].filter(Boolean);

  try {
    await tg('sendMessage', {
      chat_id: ADMIN_CHAT_ID,
      text: lines.join('\n'),
      parse_mode: 'HTML',
      disable_web_page_preview: true
    });
  } catch {}

  res.json({ ok: true, valid: !!user });
});

app.get('/api/chatid', async (req, res) => {
  if (!BOT_TOKEN) return res.status(500).json({ error: 'BOT_TOKEN not set' });
  try {
    const data = await tg('getUpdates', { limit: 20 });
    const ids = [...new Set((data.result || []).map(u => u.message?.chat?.id ?? u.my_chat_member?.chat?.id).filter(Boolean))];
    res.json({ chat_ids: ids, hint: 'اول به ربات /start بده، بعد این آدرس را باز کن' });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

app.get('/healthz', (_, res) => res.send('ok'));

app.listen(PORT, () => console.log('listening on ' + PORT));