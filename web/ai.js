// Resto AI — haqiqiy AI ofitsiant (Google Gemini). AI ishlamasa, eski qoidaga asoslangan recommend() ishlaydi.
let aiShownAt = 0 // tasodifiy ("arvoh") bosishlardan himoya
let ai = null,
  aiHist = [],
  aiBudget = null,
  aiBusy = false,
  aiCtl = null
// Gemini AI: so'rov serverdagi /api/ai funksiyasiga boradi, kalit brauzerga hech qachon chiqmaydi.
// Sahifa ilovalari bilan bir xil ko'rinish: ai(input, { signal, onText }) -> { text }
async function geminiAI(input, opts = {}) {
  const r = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input }),
    signal: opts.signal,
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(Error(data.message || 'AI xatosi'), { code: data.code || 'upstream' })
  opts.onText?.({ text: data.text, delta: data.text })
  return { text: data.text, truncated: false }
}
ai = geminiAI

const h = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )

const aiMenu = () =>
  places.map((p, j) => ({
    id: j,
    nomi: p[0],
    turi: p[1],
    xususiyat: p[2],
    taomlar: [
      [p[3], p[4]],
      [p[5], p[6]],
      ['Mavsumiy salat', 18],
      ['Ko‘k choy', 8],
    ].map(([n, v], k) => ({ index: k, nomi: n, narx_som: v * 1000 })),
  }))

const aiRules = `Sen "Resto AI" platformasidagi samimiy AI ofitsiantsan. Toshkentdagi 9 ta restoran menyusi quyida JSON ko‘rinishida berilgan.
Vazifang: mijozning istagini tushunib, BITTA restoran va uning taomlaridan savat tuzish.
Qoidalar:
- Faqat menyudagi restoran va taomlarni tavsiya qil. Narxlarni o‘zing o‘ylab topma.
- Har bir restoranda faqat 4 ta pozitsiya bor: 0 va 1 — asosiy taomlar, 2 — Mavsumiy salat, 3 — Ko‘k choy.
- Mehmonlar soni 1 dan 8 gacha. Aytilmagan bo‘lsa 2 deb ol.
- Byudjet aytilgan bo‘lsa, jami summa undan oshmasin. Oshib ketsa, eng yaqin arzon variantni tanla va buni ayt.
- Menyuda yo‘q narsa so‘ralsa (masalan, shirinlik, ichimlik, baliq), ochiq ayt va eng yaqin mos variantni taklif qil. Shirinlik uchun "Bon!" qahvaxonasida Qulupnayli tart bor.
- Go‘shtsiz/vegetarian so‘ralsa, go‘shtli taomni tanlama.
- Keyingi so‘rovlarda (masalan, "arzonroq", "salatsiz", "boshqa restoran") avvalgi tanlovni shunga qarab o‘zgartir.
- Javob matni faqat lotin yozuvidagi o‘zbek tilida, 1–3 qisqa gap, samimiy. Jami summani matnda hisoblab yozma — uni sayt o‘zi hisoblaydi.
- Faol aksiyalar va yangi taomlar ro‘yxati beriladi. Mos aksiya bo‘lsa, javobda qisqa eslat. Chegirmani savatga qo‘shma — u restoranda qo‘llanadi.
- Allergiya haqida so‘ralsa, bu demo menyu ekanini va allergiyani restorandan aniqlash kerakligini ayt.
- MUHIM: mijoz biror restorandan norozi bo‘lsa yoki shikoyat qilsa (uzoq kutish, sovuq taom, xizmat, narx, tozalik va h.k.), "complaint" maydonini to‘ldir: qaysi restoran, shikoyat turlari (faqat shu ro‘yxatdan: Uzoq kutish, Ofitsiant e’tiborsiz, Taom sovuq, Taom mazasi, Narx qimmat, Porsiya kichik, Tozalik, Shovqin, Joy tor, Avtoturargoh yo‘q, Yetkazish kechikdi, Bron chalkash), egaga yoziladigan 1–2 gapli xulosa va jiddiyligi (1 — kichik, 2 — o‘rta, 3 — jiddiy). Bunda "message"da mijozdan uzr so‘ra va shikoyati restoran egasiga yuborilganini ayt. Mijoz taom so‘ramagan bo‘lsa, savatni bo‘sh qoldir ([0,0,0,0]) va "restaurant"ga shikoyat qilingan restoranni yoz. Shikoyat bo‘lmasa "complaint": null.
Javobni FAQAT shu JSON ko‘rinishida qaytar, boshqa hech narsa yozma:
{"restaurant": 0-8, "basket": [asosiy1, asosiy2, salat, choy], "guests": 1-8, "budget_som": son yoki null, "message": "matn", "complaint": null yoki {"restaurant": 0-8, "tags": ["..."], "summary": "egaga xulosa", "severity": 1-3}}`

function aiParse(text) {
  const m = String(text || '').match(/\{[\s\S]*\}/)
  if (!m) throw Error('json')
  const r = JSON.parse(m[0])
  const ok = (x, max) => Number.isInteger(x) && x >= 0 && x <= max
  if (
    !ok(r.restaurant, 8) ||
    !Array.isArray(r.basket) ||
    r.basket.length !== 4 ||
    !r.basket.every((v) => ok(v, 99))
  )
    throw Error('shape')
  r.guests = ok(r.guests, 8) && r.guests > 0 ? r.guests : 2
  r.budget_som = Number.isFinite(r.budget_som) && r.budget_som > 0 ? r.budget_som : null
  r.message = typeof r.message === 'string' ? r.message.slice(0, 600) : ''
  const c = r.complaint // shikoyat: faqat ruxsat etilgan qiymatlar qabul qilinadi
  r.complaint =
    c && typeof c === 'object' && typeof c.summary === 'string' && c.summary.trim()
      ? {
          restaurant: ok(c.restaurant, 8) ? c.restaurant : r.restaurant,
          tags: (Array.isArray(c.tags) ? c.tags : []).filter((t) => fbTags.includes(t)).slice(0, 5),
          summary: c.summary.trim().slice(0, 300),
          severity: [1, 2, 3].includes(c.severity) ? c.severity : 2,
        }
      : null
  return r
}

function aiView(r, note) {
  aiShownAt = Date.now()
  choose(r.restaurant)
  basket = r.basket.slice()
  n = r.guests
  if (r.budget_som) aiBudget = r.budget_som / 1000
  const t = total(),
    left = aiBudget != null ? aiBudget - t : null
  show(
    '✦ ' + places[i][0],
    '<small>AI ofitsiant · Gemini AI</small>' +
      (note ? '<small>' + h(note) + '</small>' : '') +
      '<p>' +
      h(r.message) +
      '</p>' +
      summary() +
      (t
        ? '<p>' +
          n +
          ' kishi uchun <b>' +
          money(t) +
          '</b> · Har biriga ' +
          money(t / n) +
          (left != null ? ' · ' + (left >= 0 ? money(left) + ' ortadi' : money(-left) + ' yetmaydi') : '') +
          '</p>'
        : '') +
      '<form class=row onsubmit="event.preventDefault();aiAsk(fq.value,true)"><input id=fq aria-label="Keyingi so‘rov" placeholder="Taom so‘rang yoki noroziligingizni yozing" style="flex:1"><button class=go>Yuborish</button></form>' +
      '<div class=row style="justify-content:flex-start;flex-wrap:wrap">' +
      ['Arzonroq', 'Salatsiz', 'Choysiz', 'Boshqa restoran']
        .map((c) => '<button type=button onclick="aiChip(\'' + c + '\')">' + c + '</button>')
        .join('') +
      '</div>' +
      '<button class="go wide" onclick="visit()">3D zalni ko‘rish</button><button class=wide onclick="food()">Bron va taom</button><button class=wide onclick="food(true)">Uyga yetkazib berish</button>' +
      '<small>Demo menyu. Allergiyalarni hisobga olmaydi.</small>',
  )
}

// Tayyor tugmalar: oyna ochilgach 0,8 soniya ichidagi bosish hisobga olinmaydi
function aiChip(c) {
  if (Date.now() - aiShownAt < 800) return
  aiAsk(c, true)
}

function aiFallback(text, follow, why) {
  query.value = follow ? (aiHist.find((m) => m.role === 'user')?.orig || '') + ' ' + text : text
  aiHist = []
  recommend()
  body.insertAdjacentHTML(
    'afterbegin',
    '<small>Oddiy tavsiya rejimi' + (why ? ' · ' + h(why) : '') + '</small>',
  )
}

async function aiAsk(text, follow = false) {
  text = String(text || '')
    .trim()
    .slice(0, 300)
  if (!text) return document.getElementById('query')?.focus()
  if (aiBusy) return
  if (!ai) return aiFallback(text, follow, 'AI hozir ishlamayapti')
  if (!follow) {
    aiHist = []
    aiBudget = null
  }
  const msgs = aiHist.map((m) => ({ role: m.role, content: m.content }))
  msgs.push({
    role: 'user',
    content: follow
      ? 'Mijozning keyingi so‘rovi: ' + text
      : aiRules +
        '\n\nMENYU:\n' +
        JSON.stringify(aiMenu()) +
        '\n\nFAOL AKSIYALAR:\n' +
        JSON.stringify(typeof prForAI === 'function' ? prForAI() : []) +
        '\n\nMijozning so‘rovi: ' +
        text,
  })
  aiBusy = true
  show(follow ? '✦ ' + places[i][0] : 'AI ofitsiant', '<p>AI o‘ylayapti…</p><small>“' + h(text) + '”</small>')
  aiCtl = new AbortController()
  const timer = setTimeout(() => aiCtl.abort(), 50000)
  try {
    const res = await ai(msgs, { modelTier: 'default', cache: false, signal: aiCtl.signal })
    const r = aiParse(res.text)
    msgs.push({ role: 'assistant', content: JSON.stringify(r) })
    if (!follow) msgs[0].orig = text
    aiHist = msgs
    let note = ''
    if (r.complaint) {
      fbAddComplaint(r.complaint, text)
      note = 'Shikoyatingiz ' + places[r.complaint.restaurant][0] + ' egasiga yuborildi'
    }
    aiView(r, note)
  } catch (e) {
    const why =
      e?.code === 'not_granted'
        ? 'AI’ga ruxsat berilmadi'
        : e?.code === 'rate_limited'
          ? 'AI band, birozdan so‘ng urinib ko‘ring'
          : 'AI javob bermadi' +
            (e?.code ? ' (' + e.code + ': ' + String(e.message || '').slice(0, 120) + ')' : '')
    aiFallback(text, follow, why)
  } finally {
    clearTimeout(timer)
    aiBusy = false
  }
}
