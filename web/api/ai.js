// Vercel serverless funksiyasi: brauzerdan kelgan so'rovni Google Gemini'ga yuboradi.
// API kalit faqat serverda — Vercel sozlamalaridagi GEMINI_API_KEY o'zgaruvchisida saqlanadi.

const MODELS = [process.env.GEMINI_MODEL, 'gemini-flash-latest', 'gemini-2.5-flash'].filter(Boolean)
const LIMIT_PER_MIN = 15
const hits = new Map() // oddiy cheklov: bir IP dan daqiqasiga 15 ta so'rov

function tooMany(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < 60_000)
  list.push(now)
  hits.set(ip, list)
  return list.length > LIMIT_PER_MIN
}

// Sahifa matn yoki [{role, content}] ro'yxatini yuboradi — Gemini formatiga o'tkazamiz
function toContents(input) {
  const list = typeof input === 'string' ? [{ role: 'user', content: input }] : input
  if (!Array.isArray(list) || !list.length || list.length > 30) return null
  const contents = list.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '').slice(0, 20_000) }],
  }))
  return contents[contents.length - 1].role === 'user' ? contents : null
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ code: 'method', message: 'Faqat POST' })
  const key = process.env.GEMINI_API_KEY
  if (!key) return res.status(500).json({ code: 'no_key', message: 'GEMINI_API_KEY sozlanmagan' })

  const ip =
    String(req.headers['x-forwarded-for'] || '')
      .split(',')[0]
      .trim() || 'unknown'
  if (tooMany(ip)) return res.status(429).json({ code: 'rate_limited', message: 'Juda ko‘p so‘rov' })

  const contents = toContents(req.body?.input)
  if (!contents) return res.status(400).json({ code: 'bad_input', message: 'So‘rov noto‘g‘ri' })

  for (const model of MODELS) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents, generationConfig: { temperature: 0.6, maxOutputTokens: 1200 } }),
        },
      )
      if (r.status === 404) continue // model nomi eskirgan bo'lsa — keyingisini sinaymiz
      const data = await r.json()
      if (r.status === 429)
        return res.status(429).json({ code: 'rate_limited', message: 'Gemini limiti tugadi' })
      if (!r.ok)
        return res.status(502).json({ code: 'upstream', message: data?.error?.message || 'Gemini xatosi' })
      const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('')
      return res.status(200).json({ text, model })
    } catch {
      return res.status(502).json({ code: 'network', message: 'Gemini bilan aloqa yo‘q' })
    }
  }
  return res.status(502).json({ code: 'no_model', message: 'Mos Gemini modeli topilmadi' })
}
