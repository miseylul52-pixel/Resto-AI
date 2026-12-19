// Vercel serverless funksiyasi: kechki AI hisobotni restoran egasiga Telegram orqali yuboradi.
// notify.js bilan bir xil sozlamalar: TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID.

const LIMIT_PER_MIN = 3
const hits = new Map()

function tooMany(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < 60_000)
  list.push(now)
  hits.set(ip, list)
  return list.length > LIMIT_PER_MIN
}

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

  const text = String(req.body?.text || '')
    .trim()
    .slice(0, 3500)
  if (!text) return res.status(400).json({ sent: false, reason: 'empty' })

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Oddiy matn (parse_mode yo'q) — hisobotdagi belgilar xabarni buzolmaydi
      body: JSON.stringify({ chat_id: chat, text: '📊 ' + text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(10_000),
    })
    return res.status(200).json({ sent: r.ok })
  } catch {
    return res.status(200).json({ sent: false, reason: 'network' })
  }
}
