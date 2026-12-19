// Resto AI — ikki xil ko'rinish: Mijoz (restoranlar) va Tadbirkor kabineti (natijalar).
// Manzil: #tadbirkor — kabinet, qolgani — mijoz sahifasi.

let tadR = 0

function tadShow() {
  const owner = location.hash === '#tadbirkor'
  document.getElementById('vMijoz').hidden = owner
  document.getElementById('vTad').hidden = !owner
  document.getElementById('mMijoz').className = owner ? '' : 'go'
  document.getElementById('mTad').className = owner ? 'go' : ''
  document.getElementById('mOrders').hidden = owner
  if (owner) tadRender()
  scrollTo(0, 0)
}

function tadRender() {
  if (location.hash !== '#tadbirkor') return
  const s = ownerStats(tadR),
    fb = fbStats(tadR)
  const fresh = (orders || []).filter((o) => o.restaurant === tadR && o.status === 0).length
  const top = Object.entries(fb.shikoyat_turlari),
    mx = top[0]?.[1] || 1
  const promos = prActive().filter((x) => x.restaurant === tadR && !x.sample)
  const texts = fb.izohlar.slice(-4).reverse()

  tadKpi.innerHTML = [
    [s.buyurtmalar, 'buyurtma'],
    [money(s.tushum_som / 1000), 'tushum'],
    [fb.ortacha_baho + ' / 5', 'o‘rtacha baho'],
    [fresh, 'yangi buyurtma'],
  ]
    .map(([v, l]) => '<div><b>' + h(v) + '</b>' + l + '</div>')
    .join('')
  tadNote.textContent =
    s.namunaviy_malumot || fb.namunaviy
      ? 'Haqiqiy ma’lumot hali kam — raqamlar qisman namunaviy. Buyurtma va fikrlar ko‘paygani sari haqiqiy natijalar chiqadi.'
      : 'Haqiqiy buyurtmalar va mijoz fikrlari asosida.'
  tadBars.innerHTML = top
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
    .join('')
  tadFb.innerHTML = texts.length
    ? texts.map((x) => '<div class=oli>' + '★'.repeat(x.baho) + ' · ' + h(x.izoh) + '</div>').join('')
    : '<small>Hozircha izoh yo‘q.</small>'
  tadDish.innerHTML = s.taomlar
    .map((d) => '<div class=row><span>' + h(d.nomi) + '</span><b>' + d.sotildi_porsiya + ' porsiya</b></div>')
    .join('')
  tadPromo.innerHTML = promos.length
    ? promos
        .map((x) => '<div class=row><span>' + h(x.title) + '</span><small>' + h(x.kind) + '</small></div>')
        .join('')
    : '<small>Faol aksiya yo‘q.</small>'
}

function tadInit() {
  tadSel.innerHTML = places.map((p, j) => '<option value="' + j + '">' + h(p[0]) + '</option>').join('')
  tadSel.onchange = () => {
    tadR = +tadSel.value
    tadRender()
  }
  tadAi.innerHTML = ownerTasks
    .map(
      ([k, t, d]) =>
        '<button onclick="owner(tadR,\'' + k + '\')"><b>' + t + '</b><span>' + d + '</span></button>',
    )
    .join('')
  addEventListener('hashchange', tadShow)
  tadShow()
}
