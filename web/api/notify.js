// Vercel serverless funksiyasi: AI aniqlagan mijoz shikoyatini restoran egasiga Telegram orqali yuboradi.
// Sozlash (Vercel → Settings → Environment Variables):
//   TELEGRAM_BOT_TOKEN — @BotFather bergan bot tokeni
//   TELEGRAM_CHAT_ID   — xabar boradigan chat (egasining yoki guruhning ID raqami)
// Ular bo'lmasa, funksiya hech narsa yubormaydi — shikoyat baribir kabinetda saqlanadi.

const LIMIT_PER_MIN = 6
const hits = new Map()

function tooMany(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < 60_000)
  list.push(now)
  hits.set(ip, list)
  return list.length > LIMIT_PER_MIN
}

const clip = (v, n) => String(v ?? '').slice(0, n)

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ sent: false })
  const token = process.env.TELEGRAM_BOT_TOKEN,
    chat = process.env.TELEGRAM_CHAT_ID
  if (!token || !chat) return res.status(200).json({ sent: false, reason: 'not_configured' })

  const ip =
    String(req.headers['x-forwarded-for'] || '')
      .split(',')[0]
      .trim() || 'unknown'
  if (tooMany(ip)) return res.status(429).json({ sent: false, reason: 'rate_limited' })

  const b = req.body || {}
  const level = ['', 'kichik', 'o‘rta', 'JIDDIY'][[1, 2, 3].includes(b.severity) ? b.severity : 2]
  const tags = Array.isArray(b.tags)
    ? b.tags
        .slice(0, 5)
        .map((t) => clip(t, 30))
        .join(', ')
    : ''
  // Oddiy matn (parse_mode yo'q) — mijoz yozgan belgilar xabarni buzolmaydi
  const text = [
    '⚠️ Yangi mijoz shikoyati · Resto AI',
    'Restoran: ' + clip(b.restaurant, 40),
    'Jiddiylik: ' + level,
    tags ? 'Turi: ' + tags : '',
    '',
    'AI xulosasi: ' + clip(b.summary, 300),
    b.original ? 'Mijoz yozgani: "' + clip(b.original, 300) + '"' : '',
  ]
    .filter((l, k) => l || k === 4)
    .join('\n')

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(10_000),
    })
    return res.status(200).json({ sent: r.ok })
  } catch {
    return res.status(200).json({ sent: false, reason: 'network' })
  }
}
