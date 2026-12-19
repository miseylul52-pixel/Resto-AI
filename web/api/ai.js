// Vercel serverless funksiyasi: brauzerdan kelgan so'rovni Google Gemini'ga yuboradi.
// API kalit faqat serverda — Vercel sozlamalaridagi GEMINI_API_KEY o'zgaruvchisida saqlanadi.

// Model band yoki eskirgan bo'lsa, ro'yxatdagi keyingisi sinaladi
const MODELS = [
  process.env.GEMINI_MODEL,
  'gemini-flash-latest',
  'gemini-2.5-flash',
  'gemini-flash-lite-latest',
  'gemini-2.5-flash-lite',
].filter(Boolean)
const LIMIT_PER_MIN = 15
export const config = { maxDuration: 60 } // Vercel: javobni 60 soniyagacha kutish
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

  let busy = false
  for (const model of MODELS) {
    // Tezlik uchun "o'ylash" bosqichini o'chiramiz; model buni qo'llamasa, sozlamasiz qayta so'raymiz
    for (const fast of [true, false]) {
      try {
        const generationConfig = { temperature: 0.6, maxOutputTokens: 1500 }
        if (fast) generationConfig.thinkingConfig = { thinkingBudget: 0 }
        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify({ contents, generationConfig }),
            signal: AbortSignal.timeout(14_000), // sekin model — keyingisiga o'tamiz
          },
        )
        if (r.status === 404) break // model nomi eskirgan — keyingi modelga o'tamiz
        const data = await r.json()
        if (r.status === 400 && fast) continue // "o'ylash" sozlamasi qabul qilinmadi
        if (r.status === 503 || r.status === 500) {
          busy = true // model band — keyingi modelga o'tamiz
          break
        }
        if (r.status === 429)
          return res.status(429).json({ code: 'rate_limited', message: 'Gemini limiti tugadi' })
        if (!r.ok)
          return res.status(502).json({ code: 'upstream', message: data?.error?.message || 'Gemini xatosi' })
        const text = (data.candidates?.[0]?.content?.parts || [])
          .filter((p) => !p.thought)
          .map((p) => p.text || '')
          .join('')
        if (!text) return res.status(502).json({ code: 'empty', message: 'Gemini bo‘sh javob qaytardi' })
        return res.status(200).json({ text, model })
      } catch (e) {
        if (e?.name === 'TimeoutError') {
          busy = true
          break
        }
        return res.status(502).json({ code: 'network', message: 'Gemini bilan aloqa yo‘q' })
      }
    }
  }
  if (busy)
    return res
      .status(503)
      .json({ code: 'busy', message: 'Gemini serverlari hozir band, birozdan so‘ng qayta urinib ko‘ring' })
  return res.status(502).json({ code: 'no_model', message: 'Mos Gemini modeli topilmadi' })
}
