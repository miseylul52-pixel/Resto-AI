let requestKey,
  role = 0,
  filterR = -1,
  cache = '',
  sequence = 0
const statuses = ['Yangi', 'Tasdiqlandi', 'Tayyorlanmoqda', 'Tayyor', 'Yakunlandi', 'Rad etildi']
const pages = ['Buyurtmalarim', 'Tadbirkor paneli', 'Oshxona', 'Admin paneli']
const esc = (x) => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const fmt = (t) =>
  new Date(t).toLocaleString('uz-UZ', {
    timeZone: 'Asia/Tashkent',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
let mine = []
try {
  mine = JSON.parse(localStorage.getItem('restoMyTickets') || '[]')
} catch {}
// Ma'lumotlar: Claude bazasi (db) — hamma ko'radi; ruxsat bo'lmasa shu qurilmaning o'zida saqlanadi.
let dbRef = null,
  dbOk = null,
  dbOrders = []
const LKEY = 'restoLocalOrders'
const loadLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(LKEY) || '[]')
  } catch {
    return []
  }
}
const saveLocal = (a) => {
  try {
    localStorage.setItem(LKEY, JSON.stringify(a.slice(0, 300)))
  } catch {}
}
const note = (m) => {
  const el = document.getElementById('sum') || document.getElementById('sync')
  if (el) el.textContent = m
}
;(async () => {
  try {
    dbRef = await window.claude?.use?.('db')
  } catch {
    dbRef = null
  }
  if (!dbRef) {
    dbOk = false
    refresh()
    return
  }
  try {
    dbRef.collection('tickets').onSnapshot(
      (s) => {
        dbOrders = s.docs.map((d) => d.data())
        dbOk = true
        refresh()
      },
      () => {
        dbOk = false
        refresh()
      },
    )
  } catch {
    dbOk = false
    refresh()
  }
})()
async function put(o) {
  if (dbOk) {
    try {
      await dbRef.doc('tickets/' + o.id).set(o)
      dbOrders = dbOrders.filter((x) => x.id !== o.id).concat(o)
      return
    } catch {
      dbOk = false
    }
  }
  const a = loadLocal().filter((x) => x.id !== o.id)
  a.push(o)
  saveLocal(a)
}
const prices = [
  [52, 78],
  [32, 38],
  [59, 62],
  [64, 55],
  [68, 115],
  [48, 54],
  [55, 72],
  [25, 37],
  [64, 85],
]
async function api(data) {
  const list = (dbOk ? dbOrders : loadLocal())
    .slice()
    .sort((a, b) => (b.status < 4) - (a.status < 4) || b.id - a.id)
  if (!data) return list
  if (data.action === 'update') {
    const o = list.find((x) => x.id === data.id)
    if (!o || o.status !== data.from) throw Error('Holat allaqachon o‘zgargan')
    await put({ ...o, status: data.to })
    return { id: o.id }
  }
  const ex = list.find((o) => o.key === data.key)
  if (ex) return { id: ex.id }
  const q = data.qty
  if (data.seat === null) {
    if (!String(data.address || '').trim() || !q.some(Boolean)) throw Error('Manzil va taomni tanlang')
  } else {
    if (!Number.isFinite(data.arrival) || data.arrival <= Date.now())
      throw Error('Stol va kelajakdagi vaqtni tanlang')
    if (
      list.some(
        (o) =>
          o.restaurant === data.restaurant &&
          o.seat === data.seat &&
          o.status < 4 &&
          Math.abs(o.arrival - data.arrival) < 3600000,
      )
    )
      throw Error('Bu stol band. Boshqa stol yoki vaqtni tanlang.')
  }
  const cost = [...prices[data.restaurant], 18, 8].reduce((s, v, j) => s + v * q[j], 0)
  const id = Math.max(1000, ...list.map((o) => o.id)) + 1
  const o = {
    id,
    key: data.key,
    restaurant: data.restaurant,
    qty: JSON.stringify(q),
    cost,
    seat: data.seat,
    guests: data.guests,
    arrival: data.seat === null ? null : data.arrival,
    address: data.seat === null ? String(data.address).trim().slice(0, 70) : null,
    created: Date.now(),
    status: 0,
  }
  await put(o)
  return { id }
}
async function submitOrder() {
  const btn = send
  if (btn.disabled) return
  const arrival = delivery ? null : +new Date(when.value + '+05:00')
  const payload = {
    key: requestKey,
    restaurant: i,
    qty: basket.slice(),
    guests: n,
    seat: delivery ? null : seat.selectedIndex,
    arrival,
    address: delivery ? addr.value : null,
  }
  btn.disabled = true
  try {
    const { id } = await api(payload)
    mine.unshift(id)
    try {
      localStorage.restoMyTickets = JSON.stringify(mine.slice(0, 500))
    } catch {}
    if (btn.isConnected) {
      basket.fill(0)
      show(
        'Buyurtma №' + id,
        '<p>' +
          places[payload.restaurant][0] +
          ' demo paneliga yetib bordi. Tadbirkor tasdiqlashi kutilmoqda.</p><button class="wide go" onclick="panel(0)">Holatni kuzatish</button><button class="wide" onclick="panel(1)">Tadbirkor paneliga o‘tish</button><button class="wide" onclick="fbOpen(' +
          payload.restaurant +
          ')">Fikr bildirish</button>',
      )
    }
    refresh()
  } catch (e) {
    note(e.message)
    btn.disabled = false
  }
}
function panel(which = 1) {
  role = which
  filterR = which === 3 || which === 0 || which === 1 ? -1 : i
  cache = ''
  show(
    pages[role],
    (role === 0
      ? ''
      : '<div class="roles inside">' +
        pages
          .map(
            (p, j) =>
              '<button class="' +
              (j === role ? 'go' : '') +
              '" onclick="panel(' +
              j +
              ')">' +
              ['Mijoz', 'Tadbirkor', 'Oshxona', 'Admin'][j] +
              '</button>',
          )
          .slice(1)
          .join('') +
        '</div>') +
      (role === 1
        ? '<button class="go wide" onclick="owner(filterR<0?i:filterR)">AI menejer · tahlil va maslahat →</button>'
        : '') +
      (role
        ? '<select aria-label="Restoran" onchange="filterR=+this.value;cache=\'\';renderOrders()"><option value="-1">Barcha restoranlar</option>' +
          places
            .map(
              (p, j) =>
                '<option value="' + j + '" ' + (j === filterR ? 'selected' : '') + '>' + p[0] + '</option>',
            )
            .join('') +
          '</select>'
        : '') +
      '<small id=sync>Serverga ulanmoqda…</small><div id=tickets></div><small>Ochiq demo · Toshkent vaqti · Rollar bitta hisobda sinaladi</small>',
  )
  renderOrders()
  refresh()
}
async function advance(id, to, btn) {
  const o = orders.find((x) => x.id === id)
  btn.disabled = true
  try {
    await api({ action: 'update', id, from: o.status, to, restaurant: o.restaurant })
  } catch (e) {
    note(e.message)
    btn.disabled = false
  }
  cache = ''
  refresh()
}
function renderOrders() {
  const root = document.getElementById('tickets')
  if (!root) return
  const list = orders.filter(
    (o) =>
      (filterR === -1 || filterR === o.restaurant) &&
      (role !== 0 || mine.includes(o.id)) &&
      (role !== 2 || (o.status >= 1 && o.status <= 3 && o.cost > 0)),
  )
  let signature = JSON.stringify([role, filterR, list])
  if (signature === cache) return
  cache = signature
  let html =
    role === 3
      ? '<p><b>' +
        list.length +
        ' ta buyurtma</b> · ' +
        list.filter((o) => o.status < 4).length +
        ' ta faol<br>Yakunlangan savdo ' +
        money(list.filter((o) => o.status === 4).reduce((s, o) => s + o.cost, 0)) +
        '</p>'
      : ''
  if (!list.length)
    html +=
      '<p>' +
      (role === 2 ? 'Tasdiqlangan taom buyurtmalari shu yerga tushadi.' : 'Hozircha buyurtma yo‘q.') +
      '</p>'
  for (const o of list) {
    const p = places[o.restaurant],
      q = JSON.parse(o.qty),
      s = o.status
    const prep =
      [20, 18, 22, 20, 30, 25, 25, 12, 20][o.restaurant] + Math.max(0, Math.ceil((q[0] + q[1] - 4) / 2)) * 5
    const schedule =
      o.cost && o.seat !== null && s < 3
        ? '<small>Oshxonaga tavsiya · ' +
          fmt(o.arrival - prep * 60000) +
          ' da boshlash (' +
          prep +
          ' daqiqa, taxminiy)</small>'
        : ''
    const action = (to, txt) =>
      '<button class="' +
      (to === 5 ? '' : 'go') +
      '" onclick="advance(' +
      o.id +
      ',' +
      to +
      ',this)">' +
      txt +
      '</button>'
    html +=
      '<article class=ticket><div class=row><b>№' +
      o.id +
      ' · ' +
      p[0] +
      '</b><span class="state s' +
      s +
      '">' +
      (!o.cost && s === 2
        ? 'Mehmonlar keldi'
        : !o.cost && s === 3
          ? 'Xizmat tugadi'
          : o.cost && s === 3
            ? o.seat === null
              ? 'Kuryer yo‘lda'
              : 'Taom stolga qo‘yildi'
            : o.cost && s === 4
              ? o.seat === null
                ? 'Yetkazildi'
                : 'Xizmat yakunlandi'
              : statuses[s]) +
      '</span></div><small>Qabul qilindi · ' +
      fmt(o.created) +
      '</small><p>' +
      (o.seat === null
        ? 'Yetkazish · ' + esc(o.address)
        : '<b>' +
          (o.seat + 1) +
          '-stol</b> · ' +
          o.guests +
          ' kishi · ' +
          (o.cost ? 'Taom tayyor bo‘lish vaqti ' : 'Kelish vaqti ') +
          fmt(o.arrival)) +
      '</p>' +
      schedule +
      (q.some(Boolean)
        ? q
            .map((count, j) =>
              count
                ? '<div class=line><img alt="" src="dish' +
                  dishId(o.restaurant, j) +
                  '.jpg"><b>' +
                  count +
                  ' × ' +
                  [p[3], p[5], 'Mavsumiy salat', 'Ko‘k choy'][j] +
                  '</b></div>'
                : '',
            )
            .join('')
        : 'Faqat stol band qilish') +
      (role === 2 ? '' : '<p>Jami <b>' + money(o.cost) + '</b></p>') +
      '<div class="row">' +
      (role === 1 && s === 0
        ? action(1, 'Tasdiqlash') + action(5, 'Rad etish')
        : role === 1 && s === 1 && o.cost
          ? '<button onclick="panel(2);filterR=' +
            o.restaurant +
            ";document.querySelector('#body select').value=filterR;renderOrders()\">Oshxonaga o‘tish →</button>"
          : role === 2 && s === 1
            ? action(2, 'Tayyorlashni boshlash')
            : role === 2 && s === 2
              ? action(3, o.seat === null ? 'Kuryerga topshirildi' : 'Stolga qo‘yildi')
              : role === 1 && s === 3
                ? action(4, o.seat === null ? 'Yetkazildi' : 'Yakunlash')
                : role === 1 && s === 1 && !o.cost
                  ? action(2, 'Mehmonlar keldi')
                  : role === 1 && s === 2 && !o.cost
                    ? action(3, 'Xizmat tugadi')
                    : '') +
      '</div></article>'
  }
  root.innerHTML = html
}
async function refresh() {
  let version = ++sequence
  try {
    const data = await api()
    if (sequence !== version) return
    orders = data
    const count = data.filter((o) => !o.status).length
    badge.textContent = count ? ' · ' + count : ''
    document.title = count ? '(' + count + ') Yangi buyurtma · Resto AI' : 'Resto AI · Toshkent'
    if (document.getElementById('sync'))
      document.getElementById('sync').textContent =
        '● Yangilandi · ' +
        new Date().toLocaleTimeString('uz-UZ', { timeZone: 'Asia/Tashkent' }) +
        (dbOk ? ' · umumiy baza' : ' · faqat shu qurilmada saqlanadi')
    renderOrders()
    window.tadRender?.()
  } catch {
    if (document.getElementById('sync'))
      document.getElementById('sync').textContent = 'Aloqa uzildi. Qayta ulanmoqda…'
  }
}
refresh()
setInterval(() => {
  if (!document.hidden) refresh()
}, 5000)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refresh()
})
