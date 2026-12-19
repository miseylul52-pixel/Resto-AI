// Resto AI — aksiyalar va yangi taomlar: egasi e’lon qiladi, mijozlar bosh sahifada ko‘radi, AI ofitsiant eslatadi.
let prDb = null,
  prOk = false,
  prList = []
const PRKEY = 'restoLocalPromos'
const prLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(PRKEY) || '[]')
  } catch {
    return []
  }
}
const prToday = () => {
  const d = new Date()
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  )
}
const prSample = [
  {
    id: 1,
    restaurant: 0,
    kind: 'Aksiya',
    title: 'Tushlikda osh + choy',
    text: 'Soat 12:00–15:00 oralig‘ida Toshkent oshiga ko‘k choy sovg‘a.',
    discount: 0,
    until: '',
    sample: true,
  },
  {
    id: 2,
    restaurant: 7,
    kind: 'Yangi taom',
    title: 'Qulupnayli tart qaytdi',
    text: 'Yangi mavsum qulupnayidan. Nonushta va kechki qahva uchun.',
    discount: 0,
    until: '',
    sample: true,
  },
  {
    id: 3,
    restaurant: 4,
    kind: 'Aksiya',
    title: 'Dushanba steyk kuni',
    text: 'Har dushanba mol go‘shtidan steykka 10% chegirma.',
    discount: 10,
    until: '',
    sample: true,
  },
]
;(async () => {
  try {
    prDb = await window.claude?.use?.('db')
  } catch {
    prDb = null
  }
  if (!prDb) return
  try {
    prDb.collection('promos').onSnapshot(
      (s) => {
        prList = s.docs.map((d) => d.data())
        prOk = true
        prRender()
      },
      () => {
        prOk = false
      },
    )
  } catch {
    prOk = false
  }
})()
function prActive() {
  const t = prToday()
  const all = (prOk ? prList : [])
    .concat(prLocal().filter((x) => !(prOk && prList.some((y) => y.id === x.id))))
    .filter((x) => !x.until || x.until >= t)
    .sort((a, b) => b.id - a.id)
  return all.length ? all : prSample
}
function prRender() {
  window.tadRender?.()
  const el = document.getElementById('promos')
  if (!el) return
  const list = prActive().slice(0, 12)
  el.innerHTML =
    list
      .map(
        (x) =>
          '<button class=promo onclick="choose(' +
          +x.restaurant +
          ');food()"><span class=pk>' +
          h(x.kind) +
          (x.discount ? ' · −' + +x.discount + '%' : '') +
          '</span><b>' +
          h(x.title) +
          '</b><small>' +
          h(places[x.restaurant]?.[0] || '') +
          (x.until ? ' · ' + h(x.until) + ' gacha' : '') +
          '</small><span class=pt>' +
          h(x.text) +
          '</span></button>',
      )
      .join('') +
    (list[0]?.sample
      ? '<small class=pnote>Namunaviy aksiyalar. Restoran egasi o‘zinikini “AI menejer → Aksiya e’lon qilish” bo‘limida qo‘shadi.</small>'
      : '')
}
const prForAI = () =>
  prActive().map((x) => ({
    restoran_id: x.restaurant,
    restoran: places[x.restaurant]?.[0],
    turi: x.kind,
    nomi: x.title,
    tavsif: x.text,
    chegirma_foiz: x.discount || 0,
    muddati: x.until || 'cheksiz',
  }))

function prForm(r) {
  return (
    '<label>Turi<select id=prKind><option>Aksiya</option><option>Yangi taom</option></select></label>' +
    '<label>Sarlavha<input id=prTitle maxlength=60 placeholder="Masalan: Tushlikda 15% chegirma"></label>' +
    '<label>Tavsif<textarea id=prText rows=3 maxlength=200 placeholder="Shartlari: qaysi taom, qaysi soat, kimlar uchun"></textarea></label>' +
    '<div class=row><label>Chegirma, %<input id=prDisc type=number min=0 max=70 value=0></label><label>Muddati<input id=prUntil type=date></label></div>' +
    '<button class=wide id=prAi onclick="prWrite(' +
    r +
    ')">AI matn yozib bersin</button>' +
    '<button class="go wide" onclick="prSave(' +
    r +
    ')">Mijozlarga e’lon qilish</button><small id=prMsg></small>' +
    '<p><b>Faol aksiyalar</b></p>' +
    (prActive()
      .filter((x) => x.restaurant === r && !x.sample)
      .map(
        (x) =>
          '<div class=row><span>' +
          h(x.title) +
          (x.until ? ' · ' + h(x.until) + ' gacha' : '') +
          '</span><button onclick="prDel(' +
          x.id +
          ',' +
          r +
          ')">O‘chirish</button></div>',
      )
      .join('') || '<small>Hozircha yo‘q.</small>')
  )
}
async function prWrite(r) {
  if (!ai) {
    prMsg.textContent = 'AI faqat Claude’ga kirgan holda ishlaydi.'
    return
  }
  prAi.disabled = true
  prMsg.textContent = 'AI yozyapti…'
  const p = places[r],
    fb = fbStats(r)
  try {
    const res = await ai(
      'Restoran "' +
        p[0] +
        '" (' +
        p[1] +
        ') uchun mijozlarni jalb qiluvchi ' +
        prKind.value.toLowerCase() +
        ' matnini yoz. Menyu: ' +
        p[3] +
        ' ' +
        p[4] +
        ' ming, ' +
        p[5] +
        ' ' +
        p[6] +
        ' ming, Mavsumiy salat 18 ming, Ko‘k choy 8 ming so‘m. ' +
        (prTitle.value
          ? 'Egasining g‘oyasi: ' + prTitle.value + ' ' + prText.value + '. '
          : 'Mijozlarning ko‘p shikoyatini hisobga ol: ' + JSON.stringify(fb.shikoyat_turlari) + '. ') +
        'Lotin yozuvidagi o‘zbek tilida. Faqat JSON qaytar: {"title":"60 belgigacha","text":"200 belgigacha, shartlari bilan","discount":0-30}',
      { modelTier: 'default', cache: false },
    )
    const m = String(res.text).match(/\{[\s\S]*\}/),
      j = JSON.parse(m[0])
    prTitle.value = String(j.title || '').slice(0, 60)
    prText.value = String(j.text || '').slice(0, 200)
    if (Number.isInteger(j.discount) && j.discount >= 0 && j.discount <= 70) prDisc.value = j.discount
    prMsg.textContent = 'Tayyor. Tekshirib, kerak bo‘lsa o‘zgartiring.'
  } catch {
    prMsg.textContent = 'AI javob bermadi. Qayta urinib ko‘ring.'
  } finally {
    prAi.disabled = false
  }
}
async function prSave(r) {
  const o = {
    id: Date.now(),
    restaurant: r,
    kind: prKind.value === 'Yangi taom' ? 'Yangi taom' : 'Aksiya',
    title: prTitle.value.trim().slice(0, 60),
    text: prText.value.trim().slice(0, 200),
    discount: Math.max(0, Math.min(70, Math.round(+prDisc.value || 0))),
    until: prUntil.value || '',
  }
  if (!o.title) {
    prMsg.textContent = 'Sarlavhani yozing.'
    return
  }
  let shared = false
  if (prOk) {
    try {
      await prDb.doc('promos/' + o.id).set(o)
      shared = true
    } catch {}
  }
  if (!shared) {
    const a = prLocal()
    a.push(o)
    try {
      localStorage.setItem(PRKEY, JSON.stringify(a.slice(-100)))
    } catch {}
  }
  prRender()
  owner(r, 'elon')
  document.getElementById('prMsg').textContent =
    'E’lon qilindi. Mijozlar bosh sahifada ko‘radi' + (shared ? '.' : ' (hozircha faqat shu qurilmada).')
}
async function prDel(id, r) {
  if (prOk) {
    try {
      await prDb.doc('promos/' + id).delete()
    } catch {}
  }
  try {
    localStorage.setItem(PRKEY, JSON.stringify(prLocal().filter((x) => x.id !== id)))
  } catch {}
  prList = prList.filter((x) => x.id !== id)
  prRender()
  owner(r, 'elon')
}
