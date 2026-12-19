// Resto AI — restoran egasi uchun AI menejer (Gemini AI). Buyurtmalar bazasidagi raqamlar asosida ishlaydi.
const ownerTasks = [
  ['muammolar', 'Mijozga nima noqulay', 'Mijoz fikrlaridan asosiy muammolar va ularni tuzatish rejasi'],
  ['elon', 'Aksiya e’lon qilish', 'Yangi aksiya yoki taomni mijozlarga ko‘rsatish — bosh sahifada chiqadi'],
  ['tahlil', 'Savdo tahlili', 'Buyurtmalar, tushum, eng ko‘p sotilgan taom va 3 ta aniq tavsiya'],
  ['prognoz', 'Ertangi talab', 'Nechta porsiya tayyorlash kerak — isrofni kamaytirish'],
  ['narx', 'Menyu va narx', 'Qaysi taomni oldinga surish, kombo va narx maslahati'],
  ['reklama', 'Aksiya va post', 'Bo‘sh soatlarni to‘ldirish uchun aksiya va Telegram post'],
  ['sharh', 'Sharhga javob', 'Mijoz sharhiga muloyim, professional javob'],
  ['savol', 'Erkin savol', 'Biznesingiz haqida istalgan savol'],
]
let ownerR = 0,
  ownerTask = 'muammolar',
  ownerBusy = false

function ownerStats(r) {
  const p = places[r],
    names = [p[3], p[5], 'Mavsumiy salat', 'Ko‘k choy']
  const hour = (t) =>
    +new Date(t)
      .toLocaleString('en-GB', { timeZone: 'Asia/Tashkent', hour: '2-digit', hour12: false })
      .slice(0, 2)
  let list = (orders || []).filter((o) => o.restaurant === r),
    sample = false
  if (list.length < 5) {
    // haqiqiy buyurtma kam bo‘lsa — namunaviy hafta
    sample = true
    let seed = r * 7 + 3
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
    list = Array.from({ length: 64 }, (_, k) => {
      const q = [Math.round(rnd() * 4), Math.round(rnd() * 2), Math.round(rnd() * 2), Math.round(rnd() * 3)]
      const h = [12, 13, 13, 14, 19, 19, 20, 20, 21, 18, 15, 16][Math.floor(rnd() * 12)]
      return {
        qty: JSON.stringify(q),
        cost: [p[4], p[6], 18, 8].reduce((s, v, j) => s + v * q[j], 0),
        seat: rnd() < 0.35 ? null : 1,
        status: rnd() < 0.08 ? 5 : 4,
        arrival: Date.UTC(2026, 11, 7 + (k % 7), h - 5),
        created: Date.UTC(2026, 11, 7 + (k % 7), h - 6),
        guests: 1 + Math.floor(rnd() * 5),
      }
    })
  }
  const ok = list.filter((o) => o.status !== 5),
    dish = [0, 0, 0, 0],
    hours = {}
  ok.forEach((o) => {
    JSON.parse(o.qty).forEach((c, j) => (dish[j] += c))
    const hh = hour(o.arrival || o.created)
    hours[hh] = (hours[hh] || 0) + 1
  })
  const revenue = ok.reduce((s, o) => s + o.cost, 0) * 1000
  return {
    restoran: p[0],
    turi: p[1],
    namunaviy_malumot: sample,
    buyurtmalar: list.length,
    rad_etilgan: list.length - ok.length,
    yetkazib_berish: ok.filter((o) => o.seat === null).length,
    stol_band: ok.filter((o) => o.seat !== null).length,
    tushum_som: revenue,
    ortacha_chek_som: ok.length ? Math.round(revenue / ok.length) : 0,
    taomlar: names.map((nm, j) => ({
      nomi: nm,
      narx_som: [p[4], p[6], 18, 8][j] * 1000,
      sotildi_porsiya: dish[j],
    })),
    soatlar_boyicha_buyurtma: hours,
  }
}

const ownerPrompts = {
  muammolar:
    'Mijoz fikrlarini (fikrlar bo‘limi) tahlil qil. **Asosiy muammolar** sarlavhasi ostida eng muhim 3–4 muammoni muhimlik tartibida yoz: har biri uchun nechta mijoz aytgani, 1 ta qisqa misol izoh va aniq yechim (kim, nima qiladi, qachongacha). Keyin **Bu hafta tezkor yutuq** — 1 ta eng oson va tez natija beradigan qadam. Oxirida **Natijani qanday o‘lchash** — 1–2 qator (masalan, o‘rtacha baho, kutish vaqti). Mijozlarni ayblama.',
  tahlil:
    'Savdo tahlilini qil: asosiy raqamlar (tushum, buyurtmalar, o‘rtacha chek), eng ko‘p va eng kam sotilgan taom, eng band va eng bo‘sh soatlar. Keyin tushumni oshirish uchun 3 ta aniq, darhol bajariladigan tavsiya ber.',
  prognoz:
    'Ertangi kun uchun talab prognozini ber: har bir taomdan taxminan nechta porsiya tayyorlash kerak (oralig‘i bilan), qaysi soatlarga ko‘proq oshpaz kerak. Isrofni kamaytirish bo‘yicha 2 ta maslahat qo‘sh. Bu taxmin ekanini ayt.',
  narx: 'Menyu va narx bo‘yicha maslahat ber: qaysi taomni oldinga surish, qaysi biriga kombo taklif qilish (masalan, asosiy taom + salat + choy), narxni o‘zgartirish kerakmi. Har bir taklifning sababini raqamlar bilan qisqa izohla. Narxni 15% dan ortiq o‘zgartirishni taklif qilma.',
  reklama:
    'Eng bo‘sh soatlarni toping va ularni to‘ldirish uchun 1 ta aniq aksiya taklif qil (shartlari bilan). Keyin shu aksiya uchun Telegram kanaliga tayyor post matnini yoz (3–5 qator, oxirida harakatga chaqiruv). Narxlar faqat menyudagidek bo‘lsin.',
  sharh:
    'Quyidagi mijoz sharhiga restoran nomidan muloyim, professional javob yoz (3–5 gap). Shikoyat bo‘lsa — uzr so‘ra, muammoni hal qilish yo‘lini taklif qil, ortiqcha va’da berma. Keyin egaga ichki eslatma sifatida 1–2 qatorda nimani tuzatish kerakligini yoz.',
  savol: 'Restoran egasining savoliga uning raqamlari asosida aniq, amaliy javob ber.',
}

function ownerText(t) {
  // AI matnini xavfsiz HTML’ga aylantirish
  return h(t)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) =>
      /^[-•*]\s/.test(l)
        ? '<div class=oli>' + l.replace(/^[-•*]\s/, '') + '</div>'
        : /^#+\s/.test(l)
          ? '<p><b>' + l.replace(/^#+\s/, '') + '</b></p>'
          : '<p>' + l + '</p>',
    )
    .join('')
}

function owner(r = i, task = ownerTask) {
  ownerR = r
  ownerTask = task
  const need = task === 'sharh' || task === 'savol'
  show(
    'AI menejer',
    '<small>Restoran egasi uchun · Gemini AI</small>' +
      '<select id=ownSel aria-label="Restoran" onchange="owner(+this.value)">' +
      places
        .map((p, j) => '<option value="' + j + '"' + (j === r ? ' selected' : '') + '>' + p[0] + '</option>')
        .join('') +
      '</select>' +
      '<div class=otabs>' +
      ownerTasks
        .map(
          ([k, t]) =>
            '<button type=button class="' +
            (k === task ? 'go' : '') +
            '" onclick="owner(ownerR,\'' +
            k +
            '\')">' +
            t +
            '</button>',
        )
        .join('') +
      '</div>' +
      '<small>' +
      ownerTasks.find((x) => x[0] === task)[2] +
      '</small>' +
      (task === 'elon'
        ? prForm(r)
        : (need
            ? '<textarea id=ownIn rows=3 maxlength=800 aria-label="Matn" placeholder="' +
              (task === 'sharh'
                ? 'Masalan: Osh mazali, lekin 40 daqiqa kutdik, ofitsiant e’tibor bermadi.'
                : 'Masalan: Kechki payt mijoz kam, nima qilay?') +
              '"></textarea>'
            : '') +
          '<button class="go wide" id=ownGo onclick="ownerRun()">AI’dan so‘rash →</button>' +
          '<div id=ownOut></div>'),
  )
}

async function ownerRun() {
  if (ownerBusy) return
  const s = ownerStats(ownerR)
  s.mijoz_fikrlari = fbStats(ownerR)
  const fb = s.mijoz_fikrlari,
    input = document.getElementById('ownIn')?.value.trim() || ''
  const out = document.getElementById('ownOut'),
    btn = document.getElementById('ownGo')
  if ((ownerTask === 'sharh' || ownerTask === 'savol') && !input) {
    out.innerHTML = '<p>Avval matnni yozing.</p>'
    return
  }
  const isFb = ownerTask === 'muammolar'
  const head =
    '<small>' +
    (isFb
      ? fb.namunaviy
        ? 'Namunaviy mijoz fikrlari asosida (haqiqiy fikrlar hali kam)'
        : fb.fikrlar_soni + ' ta haqiqiy mijoz fikri asosida'
      : s.namunaviy_malumot
        ? 'Namunaviy haftalik ma’lumot asosida (haqiqiy buyurtmalar hali kam)'
        : s.buyurtmalar + ' ta haqiqiy buyurtma asosida') +
    '</small>'
  const top = Object.entries(fb.shikoyat_turlari),
    mx = top[0]?.[1] || 1
  const facts = isFb
    ? '<div class=ofacts><div><b>' +
      fb.fikrlar_soni +
      '</b>fikr</div><div><b>' +
      fb.ortacha_baho +
      ' / 5</b>o‘rtacha baho</div><div><b>' +
      fb.past_baholar_1_3 +
      '</b>past baho</div></div>' +
      '<div class=obars>' +
      top
        .slice(0, 6)
        .map(
          ([t, c]) =>
            '<div><span>' +
            h(t) +
            '</span><i style="width:' +
            Math.round((c / mx) * 100) +
            '%"></i><b>' +
            c +
            '</b></div>',
        )
        .join('') +
      '</div>'
    : '<div class=ofacts><div><b>' +
      s.buyurtmalar +
      '</b>buyurtma</div><div><b>' +
      money(s.tushum_som / 1000) +
      '</b>tushum</div><div><b>' +
      money(s.ortacha_chek_som / 1000) +
      '</b>o‘rtacha chek</div></div>'
  if (!ai) {
    out.innerHTML =
      head + facts + '<p>AI hozir ishlamayapti. Yuqorida asosiy raqamlar.</p>'
    return
  }
  ownerBusy = true
  btn.disabled = true
  out.innerHTML = head + facts + '<p class=othink>AI tahlil qilyapti…</p>'
  const prompt =
    'Sen "Resto AI" platformasidagi restoran egalari uchun AI biznes-maslahatchisan (menejer). Toshkent, O‘zbekiston.\n' +
    'Faqat lotin yozuvidagi o‘zbek tilida, qisqa va aniq yoz. Sarlavhalar uchun **qalin** matn, ro‘yxat uchun "- " ishlat. 180 so‘zdan oshma.\n' +
    'Faqat berilgan raqamlar va mijoz fikrlariga tayan, raqam to‘qib chiqarma. Ma’lumot namunaviy bo‘lsa, bir marta eslat.\n\n' +
    'VAZIFA: ' +
    ownerPrompts[ownerTask] +
    '\n\nRESTORAN MA’LUMOTLARI (JSON):\n' +
    JSON.stringify(s) +
    (input ? '\n\nEGANING MATNI:\n' + input : '')
  const box2 = document.createElement('div')
  box2.className = 'oans'
  try {
    const res = await ai(prompt, {
      modelTier: 'default',
      cache: false,
      onText: ({ text }) => {
        if (!box2.isConnected) {
          out.querySelector('.othink')?.replaceWith(box2)
        }
        box2.innerHTML = ownerText(text)
      },
    })
    if (!box2.isConnected) out.querySelector('.othink')?.replaceWith(box2)
    box2.innerHTML = ownerText(res.text)
    out.insertAdjacentHTML(
      'beforeend',
      "<button class=wide onclick=\"navigator.clipboard?.writeText(document.querySelector('.oans').innerText).then(()=>this.textContent='Nusxalandi ✓').catch(()=>{})\">Matnni nusxalash</button>",
    )
  } catch (e) {
    const t = out.querySelector('.othink')
    if (t)
      t.textContent =
        e?.code === 'rate_limited'
          ? 'AI band, birozdan so‘ng urinib ko‘ring.'
          : e?.code === 'not_granted'
            ? 'AI’ga ruxsat berilmadi.'
            : 'AI javob bermadi' + (e?.code ? ' (' + e.code + ': ' + String(e.message || '').slice(0, 120) + ')' : '') + '. Qayta urinib ko‘ring.'
  } finally {
    ownerBusy = false
    if (btn.isConnected) btn.disabled = false
  }
}
