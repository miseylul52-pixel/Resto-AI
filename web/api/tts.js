// Vercel serverless funksiyasi: matnni Gemini TTS orqali ovozga aylantiradi (WAV).
// AI ofitsiant 3D zalda mijozni ovoz bilan kutib olishi uchun. Kalit: GEMINI_API_KEY.

export const config = { maxDuration: 30 }

const MODELS = [
  process.env.GEMINI_TTS_MODEL,
  'gemini-2.5-flash-preview-tts',
  'gemini-2.5-pro-preview-tts',
].filter(Boolean)
const VOICE = process.env.GEMINI_TTS_VOICE || 'Aoede' // iliq ayol ovozi
const LIMIT_PER_MIN = 10
const hits = new Map()
const cache = new Map() // bir xil salom qayta-qayta so'ralmasin

function tooMany(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < 60_000)
  list.push(now)
  hits.set(ip, list)
  return list.length > LIMIT_PER_MIN
}

// Gemini xom PCM (16-bit, mono) qaytaradi — brauzer o'ynashi uchun WAV sarlavhasini qo'shamiz
function pcmToWav(pcm, rate) {
  const head = Buffer.alloc(44)
  head.write('RIFF', 0)
  head.writeUInt32LE(36 + pcm.length, 4)
  head.write('WAVE', 8)
  head.write('fmt ', 12)
  head.writeUInt32LE(16, 16)
  head.writeUInt16LE(1, 20) // PCM
  head.writeUInt16LE(1, 22) // mono
  head.writeUInt32LE(rate, 24)
  head.writeUInt32LE(rate * 2, 28)
  head.writeUInt16LE(2, 32)
  head.writeUInt16LE(16, 34)
  head.write('data', 36)
  head.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([head, pcm])
}

// Diagnostika: har bir TTS modeli javob beryaptimi (ovozsiz, faqat holat)
async function check(key, res) {
  if (!key) return res.status(200).json({ key: false })
  const out = []
  for (const model of MODELS) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Say warmly: Assalomu alaykum! Xush kelibsiz!' }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
            },
          }),
          signal: AbortSignal.timeout(20_000),
        },
      )
      const d = await r.json().catch(() => ({}))
      out.push({
        model,
        status: r.status,
        audio: !!(d.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData),
        finish: d.candidates?.[0]?.finishReason,
        parts: (d.candidates?.[0]?.content?.parts || []).map((p) => Object.keys(p).join('+')),
        feedback: d.promptFeedback?.blockReason,
        error: d.error?.message?.slice(0, 160),
      })
    } catch (e) {
      out.push({ model, error: String(e?.name || e) })
    }
  }
  return res.status(200).json({ key: true, voice: VOICE, out })
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const key = process.env.GEMINI_API_KEY
  if (req.method === 'GET') return check(key, res) // tekshiruv: /api/tts?check=1
  if (req.method !== 'POST') return res.status(405).json({ code: 'method' })
  if (!key) return res.status(500).json({ code: 'no_key' })

  const text = String(req.body?.text || '')
    .trim()
    .slice(0, 300)
  if (!text) return res.status(400).json({ code: 'bad_input' })

  const send = (wav) => {
    res.setHeader('Content-Type', 'audio/wav')
    res.status(200).end(wav)
  }
  if (cache.has(text)) return send(cache.get(text))

  const ip =
    String(req.headers['x-forwarded-for'] || '')
      .split(',')[0]
      .trim() || 'unknown'
  if (tooMany(ip)) return res.status(429).json({ code: 'rate_limited' })

  for (const model of MODELS) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: 'Say warmly and politely, in Uzbek, like a friendly restaurant waitress: ' + text },
                ],
              },
            ],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
            },
          }),
          signal: AbortSignal.timeout(20_000),
        },
      )
      if (r.status === 404 || r.status === 503 || r.status === 500) continue
      if (!r.ok) return res.status(502).json({ code: 'upstream', status: r.status })
      const data = await r.json()
      const part = (data.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data)
      if (!part) return res.status(502).json({ code: 'empty' })
      const rate = +(/rate=(\d+)/.exec(part.inlineData.mimeType || '')?.[1] || 24000)
      const wav = pcmToWav(Buffer.from(part.inlineData.data, 'base64'), rate)
      if (cache.size > 60) cache.clear()
      cache.set(text, wav)
      return send(wav)
    } catch {
      continue // vaqt tugadi yoki aloqa yo'q — keyingi modelni sinaymiz
    }
  }
  return res.status(503).json({ code: 'busy' })
}
