// Resto AI — mijoz fikrlari: nima noqulay bo‘ldi? (Claude bazasi; ruxsat bo‘lmasa shu qurilmada saqlanadi)
const fbTags = [
  'Uzoq kutish',
  'Ofitsiant e’tiborsiz',
  'Taom sovuq',
  'Taom mazasi',
  'Narx qimmat',
  'Porsiya kichik',
  'Tozalik',
  'Shovqin',
  'Joy tor',
  'Avtoturargoh yo‘q',
  'Yetkazish kechikdi',
  'Bron chalkash',
]
let fbDb = null,
  fbOk = false,
  fbList = [],
  fbPick = { r: 0, rating: 0, tags: [] }
const FBKEY = 'restoLocalFeedback'
const fbLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(FBKEY) || '[]')
  } catch {
    return []
  }
}
;(async () => {
  try {
    fbDb = await window.claude?.use?.('db')
  } catch {
    fbDb = null
  }
  if (!fbDb) return
  try {
    fbDb.collection('feedback').onSnapshot(
      (s) => {
        fbList = s.docs.map((d) => d.data())
        fbOk = true
      },
      () => {
        fbOk = false
      },
    )
  } catch {
    fbOk = false
  }
})()
const fbAll = () =>
  (fbOk ? fbList : []).concat(fbLocal().filter((x) => !(fbOk && fbList.some((y) => y.id === x.id))))

function fbOpen(r = i) {
  fbPick = { r, rating: 0, tags: [] }
  show(
    'Fikr bildirish · ' + places[r][0],
    '<small>Fikringizni restoran egasi ko‘radi. AI barcha fikrlarni jamlab, nimani tuzatish kerakligini aytadi.</small>' +
      '<p><b>Umumiy baho</b></p><div class=row id=fbStars style="justify-content:flex-start">' +
      [1, 2, 3, 4, 5]
        .map((k) => '<button type=button aria-label="' + k + ' baho" onclick="fbStar(' + k + ')">★</button>')
        .join('') +
      '</div>' +
      '<p><b>Nima noqulay bo‘ldi?</b></p><div class=otabs id=fbTagBox>' +
      fbTags
        .map((t, k) => '<button type=button onclick="fbTag(' + k + ',this)">' + t + '</button>')
        .join('') +
      '</div>' +
      '<textarea id=fbText rows=3 maxlength=500 aria-label="Izoh" placeholder="Batafsil yozing: masalan, kechki 8 da 40 daqiqa kutdik, hech kim kelmadi."></textarea>' +
      '<button class="go wide" id=fbSend onclick="fbSave()">Yuborish</button><small id=fbMsg>Demo. Ism yoki telefon yozmang.</small>',
  )
}
function fbStar(k) {
  fbPick.rating = k
  ;[...fbStars.children].forEach((b, j) => {
    b.className = j < k ? 'go' : ''
  })
}
function fbTag(k, el) {
  const t = fbTags[k],
    a = fbPick.tags
  const at = a.indexOf(t)
  if (at < 0) a.push(t)
  else a.splice(at, 1)
  el.className = at < 0 ? 'go' : ''
}
async function fbSave() {
  const text = fbText.value.trim().slice(0, 500)
  if (!fbPick.rating) {
    fbMsg.textContent = 'Avval bahoni tanlang (1–5 yulduz).'
    return
  }
  if (fbPick.rating < 5 && !fbPick.tags.length && !text) {
    fbMsg.textContent = 'Nima noqulay bo‘lganini belgilang yoki yozing.'
    return
  }
  const o = {
    id: Date.now() * 100 + Math.floor(Math.random() * 100),
    restaurant: fbPick.r,
    rating: fbPick.rating,
    tags: fbPick.tags.slice(0, 12),
    text,
    created: Date.now(),
  }
  fbSend.disabled = true
  let shared = false
  if (fbOk) {
    try {
      await fbDb.doc('feedback/' + o.id).set(o)
      shared = true
    } catch {}
  }
  if (!shared) {
    const a = fbLocal()
    a.push(o)
    try {
      localStorage.setItem(FBKEY, JSON.stringify(a.slice(-300)))
    } catch {}
  }
  show(
    'Rahmat!',
    '<p>Fikringiz ' +
      places[o.restaurant][0] +
      ' egasiga yetkazildi. AI uni boshqa fikrlar bilan birga tahlil qiladi.</p>' +
      '<button class="go wide" onclick="owner(' +
      o.restaurant +
      ',\'muammolar\')">Restoran egasi nimani ko‘radi →</button><button class=wide onclick="box.close()">Yopish</button>',
  )
}

// Haqiqiy fikr kam bo‘lsa — har restoran uchun namunaviy fikrlar
function fbSample(r) {
  const bank = [
    ['Uzoq kutish', 'Kechki payt taom 45 daqiqada keldi'],
    ['Uzoq kutish', 'Hisobni olib kelishlarini 15 daqiqa kutdik'],
    ['Ofitsiant e’tiborsiz', 'Ofitsiantni chaqirib bo‘lmadi, hammasi band edi'],
    ['Taom sovuq', 'Osh iliq emas, sovib qolgan edi'],
    ['Narx qimmat', 'Choy va salat uchun narx baland'],
    ['Porsiya kichik', 'Porsiya kutganimdan kichik'],
    ['Shovqin', 'Musiqa juda baland, gaplashib bo‘lmadi'],
    ['Joy tor', 'Stollar zich, bolalar aravachasi sig‘madi'],
    ['Avtoturargoh yo‘q', 'Mashina qo‘yishga joy topolmadik'],
    ['Yetkazish kechikdi', 'Yetkazib berish 1 soatdan oshdi'],
    ['Bron chalkash', 'Bron qilgan stolimizni boshqalarga berib qo‘yishgan'],
    ['Tozalik', 'Hojatxona toza emas edi'],
  ]
  let seed = r * 13 + 5
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
  const weight = bank.map((_, k) => ((k + r) % 4 === 0 ? 4 : (k * 3 + r) % 5 === 0 ? 2.5 : 0.7))
  const pick = () => {
    let x = rnd() * weight.reduce((a, b) => a + b),
      k = 0
    while ((x -= weight[k]) > 0) k++
    return bank[k]
  }
  return Array.from({ length: 36 }, (_, n) => {
    const good = rnd() < 0.3,
      [tag, text] = pick()
    return good
      ? { restaurant: r, rating: 5, tags: [], text: n % 2 ? 'Taom mazali, rahmat' : '', created: 0 }
      : { restaurant: r, rating: 1 + Math.floor(rnd() * 3), tags: [tag], text, created: 0 }
  })
}

function fbStats(r) {
  let list = fbAll().filter((x) => x.restaurant === r),
    sample = false
  if (list.length < 5) {
    list = list.concat(fbSample(r))
    sample = true
  }
  const tags = {}
  list.forEach((x) => (x.tags || []).forEach((t) => (tags[t] = (tags[t] || 0) + 1)))
  const ranked = Object.entries(tags).sort((a, b) => b[1] - a[1])
  return {
    namunaviy: sample,
    fikrlar_soni: list.length,
    ortacha_baho: list.length ? +(list.reduce((s, x) => s + x.rating, 0) / list.length).toFixed(1) : 0,
    past_baholar_1_3: list.filter((x) => x.rating <= 3).length,
    shikoyat_turlari: Object.fromEntries(ranked),
    izohlar: list
      .filter((x) => x.text)
      .slice(-40)
      .map((x) => ({ baho: x.rating, izoh: String(x.text).slice(0, 200) })),
  }
}

// AI ofitsiant suhbatdan aniqlagan shikoyat: saqlanadi, kabinetda "Yangi shikoyatlar"da chiqadi
// va (Gemini versiyasida) Telegram orqali restoran egasiga darhol yuboriladi.
async function fbAddComplaint(c, original) {
  const o = {
    id: Date.now() * 100 + Math.floor(Math.random() * 100),
    restaurant: c.restaurant,
    rating: 4 - c.severity,
    tags: c.tags,
    text: c.summary,
    original: String(original || '').slice(0, 300),
    severity: c.severity,
    source: 'ai',
    status: 'new',
    created: Date.now(),
  }
  await fbStore(o)
  window.tadRender?.()
  if (!window.claude)
    fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        restaurant: places[o.restaurant][0],
        summary: o.text,
        tags: o.tags,
        severity: o.severity,
        original: o.original,
      }),
    }).catch(() => {})
}

async function fbStore(o) {
  if (fbOk) {
    try {
      await fbDb.doc('feedback/' + o.id).set(o)
      fbList = fbList.filter((x) => x.id !== o.id).concat(o)
      return
    } catch {}
  }
  const a = fbLocal().filter((x) => x.id !== o.id)
  a.push(o)
  try {
    localStorage.setItem(FBKEY, JSON.stringify(a.slice(-300)))
  } catch {}
}

async function fbSeen(id) {
  const o = fbAll().find((x) => x.id === id)
  if (!o) return
  await fbStore({ ...o, status: 'seen' })
  window.tadRender?.()
}
