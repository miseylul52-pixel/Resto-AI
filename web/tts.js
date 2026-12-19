// Resto AI — ofitsiant ovozi.
// Gemini versiyasida ovoz serverdagi /api/tts orqali yaratiladi; ishlamasa — telefonning o'z ovozi.
// Brauzerlar ovozni faqat mijoz biror tugmani bosgandan keyin ruxsat beradi, shuning uchun
// 3D zalga kirish tugmasi bosilganda ovoz "ochib qo'yiladi" (ttsUnlock).

const ttsAudio = new Audio()
const ttsCache = new Map()
const TTS_SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='
const ttsServer = !window.claude // Claude sahifasida tashqi so'rovlar yopiq

function ttsUnlock() {
  try {
    ttsAudio.src = TTS_SILENT
    ttsAudio.play().catch(() => {})
    window.speechSynthesis?.resume()
  } catch {}
}

// Ovozni oldindan tayyorlab qo'yish (ofitsiant yurib kelguncha yuklanadi)
function ttsFetch(text) {
  if (!ttsServer) return Promise.reject(Error('no_server'))
  if (!ttsCache.has(text)) {
    const job = fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
      .then((r) => (r.ok ? r.blob() : Promise.reject(Error('tts ' + r.status))))
      .then((b) => URL.createObjectURL(b))
    job.catch(() => ttsCache.delete(text))
    ttsCache.set(text, job)
  }
  return ttsCache.get(text)
}

function ttsBrowser(text) {
  const s = window.speechSynthesis
  if (!s) return
  s.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const voices = s.getVoices()
  const v = voices.find((x) => /^uz/i.test(x.lang)) || voices.find((x) => /^tr/i.test(x.lang))
  if (v) u.voice = v
  u.lang = v?.lang || 'uz-UZ'
  u.rate = 0.95
  s.speak(u)
}

async function ttsSay(text) {
  try {
    ttsAudio.pause()
    window.speechSynthesis?.cancel()
    ttsAudio.src = await ttsFetch(text)
    await ttsAudio.play()
  } catch {
    ttsBrowser(text)
  }
}

function ttsStop() {
  try {
    ttsAudio.pause()
    window.speechSynthesis?.cancel()
  } catch {}
}

// Tayyor salom ovozi (salom.mp3, o'zbekcha erkak ovozi). Fayl bo'lmasa — oddiy ovozga o'tamiz.
function ttsGreet(fallbackText) {
  ttsAudio.onerror = null
  try {
    ttsAudio.pause()
    window.speechSynthesis?.cancel()
    ttsAudio.onerror = () => {
      ttsAudio.onerror = null
      ttsSay(fallbackText)
    }
    ttsAudio.src = 'salom.mp3'
    ttsAudio.play().catch(() => {})
  } catch {
    ttsSay(fallbackText)
  }
}

// Salomni o'ynatib, tugagach davom etish (masalan, menyuni ochish)
function ttsGreetThen(done) {
  let called = false
  const finish = () => {
    if (called) return
    called = true
    ttsAudio.onended = ttsAudio.onerror = null
    done()
  }
  try {
    ttsAudio.pause()
    window.speechSynthesis?.cancel()
    ttsAudio.onended = finish
    ttsAudio.onerror = finish // fayl yo'q bo'lsa — darhol menyu
    ttsAudio.src = 'salom.mp3'
    ttsAudio.play().catch(finish) // brauzer ovozga ruxsat bermasa — darhol menyu
  } catch {
    finish()
  }
}
