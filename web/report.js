// Resto AI — kechki AI hisobot: kunlik xulosa restoran egasi uchun.
// AI bugungi shikoyatlar, buyurtmalar va baholarni jamlab, ertangi kun uchun maslahat yozadi.
// Gemini versiyasida hisobot Telegram orqali yuboriladi (/api/report).

const REP_HOUR = 21 // Toshkent vaqti bilan avtomatik yuborish soati
const repServer = !window.claude
const tashkent = (t, opt) => new Date(t).toLocaleString('en-GB', { timeZone: 'Asia/Tashkent', ...opt })
const repDay = (t = Date.now()) => tashkent(t, { year: 'numeric', month: '2-digit', day: '2-digit' })
const repKey = (r) => 'restoRep_' + repDay() + '_' + r

function repData(r) {
  const today = repDay()
  const isToday = (t) => t && repDay(t) === today
  const ord = (orders || []).filter((o) => o.restaurant === r && isToday(o.created))
  const cmp = fbAll().filter((x) => x.restaurant === r && isToday(x.created))
  const tags = {}
  cmp.forEach((x) => (x.tags || []).forEach((t) => (tags[t] = (tags[t] || 0) + 1)))
  return {
    restoran: places[r][0],
    sana: today,
    bugun: {
      buyurtmalar: ord.length,
      tushum_som: ord.filter((o) => o.status !== 5).reduce((s, o) => s + o.cost, 0) * 1000,
      fikrlar: cmp.length,
      jiddiy_shikoyatlar: cmp.filter((x) => x.severity === 3).length,
      shikoyat_turlari: tags,
      izohlar: cmp.slice(-10).map((x) => String(x.text).slice(0, 160)),
    },
    umumiy: { ...ownerStats(r), mijoz_fikrlari: fbStats(r) },
  }
}

// AI ishlamasa ham hisobot chiqadi — raqamlardan oddiy matn
function repPlain(d) {
  const b = d.bugun,
    top = Object.entries(b.shikoyat_turlari).sort((x, y) => y[1] - x[1])[0]
  return [
    'Bugun: ' + b.buyurtmalar + ' ta buyurtma, tushum ' + money(b.tushum_som / 1000) + '.',
    'Mijoz fikrlari: ' +
      b.fikrlar +
      ' ta' +
      (b.jiddiy_shikoyatlar ? ', shundan ' + b.jiddiy_shikoyatlar + ' tasi jiddiy' : '') +
      '.',
    top ? 'Eng ko‘p shikoyat: ' + top[0] + ' (' + top[1] + ' marta).' : 'Bugun shikoyat bo‘lmadi.',
    'O‘rtacha baho: ' + d.umumiy.mijoz_fikrlari.ortacha_baho + ' / 5.',
  ].join('\n')
}

async function repBuild(r) {
  const d = repData(r)
  const head = 'Kechki hisobot · ' + d.restoran + ' · ' + d.sana
  if (!ai) return head + '\n\n' + repPlain(d)
  try {
    const res = await ai(
      'Sen "Resto AI" platformasining AI menejerisan. Restoran egasi uchun KECHKI HISOBOT yoz (Telegram xabari).\n' +
        'Faqat lotin yozuvidagi o‘zbek tilida, oddiy matn (** va # belgisiz), 140 so‘zdan oshmasin. Bo‘limlar:\n' +
        'Bugun: — buyurtmalar, tushum, fikrlar soni (1–2 qator)\n' +
        'Mijozlar noroziligi: — bugungi asosiy shikoyatlar, bo‘lmasa shuni ayt\n' +
        'Ertaga nima qilish kerak: — 3 ta aniq qadam, "- " bilan\n' +
        'Ertangi tayyorlov: — qaysi taomdan taxminan qancha (umumiy statistikadan)\n' +
        'Faqat berilgan raqamlarga tayan. "umumiy" bo‘limi namunaviy bo‘lishi mumkin — bugungi raqamlarni undan ajrat.\n\n' +
        'MA’LUMOT (JSON):\n' +
        JSON.stringify(d),
      { modelTier: 'default', cache: false },
    )
    const text = String(res.text || '')
      .replace(/\*\*/g, '')
      .replace(/^#+\s*/gm, '')
      .trim()
    return head + '\n\n' + (text || repPlain(d))
  } catch {
    return head + '\n\n' + repPlain(d)
  }
}

async function repSend(r, auto = false) {
  const out = document.getElementById('repOut'),
    btn = document.getElementById('repBtn')
  if (btn) btn.disabled = true
  if (out) out.textContent = 'AI hisobot tayyorlayapti…'
  const text = await repBuild(r)
  let note = ''
  if (repServer) {
    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      const j = await res.json().catch(() => ({}))
      note = j.sent
        ? 'Telegramga yuborildi ✓'
        : j.reason === 'not_configured'
          ? 'Telegram sozlanmagan — hisobot faqat shu yerda.'
          : 'Telegramga yuborib bo‘lmadi.'
    } catch {
      note = 'Telegramga yuborib bo‘lmadi.'
    }
  }
  try {
    localStorage.setItem(repKey(r), '1')
    const hist = repHist().filter((x) => !(x.r === r && x.day === repDay()))
    hist.unshift({ r, day: repDay(), at: Date.now(), text, note, auto })
    localStorage.setItem('restoRepHist', JSON.stringify(hist.slice(0, 30)))
  } catch {}
  if (btn) btn.disabled = false
  repRender()
}

// Ilova ichidagi hisobotlar tarixi (har restoran uchun)
function repHist() {
  try {
    return JSON.parse(localStorage.getItem('restoRepHist') || '[]')
  } catch {
    return []
  }
}

function repRender() {
  const out = document.getElementById('repOut'),
    old = document.getElementById('repOld')
  if (!out) return
  const list = repHist().filter((x) => x.r === tadR)
  const last = list[0]
  out.textContent = last
    ? (last.auto ? 'Avtomatik hisobot' : 'Hisobot') +
      (last.note ? ' · ' + last.note : '') +
      '\n\n' +
      last.text
    : 'Bugungi hisobot hali tayyorlanmagan. Tugmani bosing yoki avtomatik yuborishni yoqing.'
  if (old)
    old.innerHTML = list
      .slice(1, 7)
      .map(
        (x) => '<details><summary>' + h(x.day) + '</summary><pre class=rep>' + h(x.text) + '</pre></details>',
      )
      .join('')
}

function repAutoOn() {
  try {
    return localStorage.getItem('restoRepAuto') === '1'
  } catch {
    return false
  }
}
function repAutoSet(on) {
  try {
    localStorage.setItem('restoRepAuto', on ? '1' : '0')
  } catch {}
}

// Kabinet ochiq turgan bo'lsa, soat 21:00 dan keyin bugungi hisobot bir marta o'zi yuboriladi
function repTick() {
  if (!repAutoOn() || location.hash !== '#tadbirkor') return
  const hour = +tashkent(Date.now(), { hour: '2-digit', hour12: false })
  let sent = false
  try {
    sent = !!localStorage.getItem(repKey(tadR))
  } catch {}
  if (hour >= REP_HOUR && !sent) repSend(tadR, true)
}

function repInit() {
  const box = document.getElementById('repAuto')
  if (box) {
    box.checked = repAutoOn()
    box.onchange = () => {
      repAutoSet(box.checked)
      repTick()
    }
  }
  repRender()
  setInterval(repTick, 60_000)
  addEventListener('hashchange', repTick)
  repTick()
}
